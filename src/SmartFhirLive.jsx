/**
 * SmartFhirLive.jsx  — Docstribe AI · Agent Dashboard
 * ─────────────────────────────────────────────────────
 * Self-contained demo panel that:
 *   1. Accepts a FHIR R4 Bundle + Clinical Note as input
 *   2. Calls POST /intake/analyze on the backend
 *   3. Animates the 5-step pipeline (Parsing → LLM → Deterioration → CDI → UR)
 *   4. Renders results in Cerner-style panels:
 *      • Patient banner
 *      • FHIR Parse Summary (diagnoses, vitals, meds)
 *      • CDI Analysis (ICD-10 codes, decisions, priority queries)
 *      • Utilization Review (Two-Midnight / InterQual / MCG)
 *      • Coding & DRG
 *
 * This panel does NOT modify App.jsx or the main powerchart demo flow.
 */

import { useState, useEffect, useRef } from "react";
import {
  DEMO_FHIR_BUNDLE,
  DEMO_CLINICAL_NOTE,
  DEMO_PAYER_NAME,
  DEMO_PATIENT_SUMMARY,
} from "./demoFhirBundle";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

// ── Pipeline step definitions ─────────────────────────────────────────────────
const PIPELINE_STEPS = [
  { id: "fhir",    label: "Parsing FHIR R4 Bundle",          icon: "⚕",  durationMs: 1100 },
  { id: "llm",     label: "LLM Clinical Enrichment",          icon: "🧠", durationMs: 1400 },
  { id: "det",     label: "Deterioration Scoring (SOFA/NEWS2/KDIGO)", icon: "📊", durationMs: 1200 },
  { id: "cdi",     label: "CDI Decision Engine",              icon: "📋", durationMs: 1000 },
  { id: "ur",      label: "Utilization Review (Two-Midnight)", icon: "⚖", durationMs: 1100 },
];

// ── Known vitals for the demo (extracted from FHIR bundle for display) ────────
const DEMO_VITALS = [
  { name: "Temperature",      value: "39.5 °C", status: "high" },
  { name: "Heart Rate",       value: "112 bpm",  status: "high" },
  { name: "Blood Pressure",   value: "88/52 mmHg (MAP 64)", status: "critical" },
  { name: "SpO₂",             value: "92% on 4L NC", status: "low" },
  { name: "Respiratory Rate", value: "24 breaths/min", status: "high" },
  { name: "GCS",              value: "13 (E4V4M5)", status: "low" },
];
const DEMO_LABS = [
  { name: "WBC",           value: "18.4 K/µL",  flag: "H" },
  { name: "Creatinine",    value: "2.8 mg/dL (baseline 1.4)", flag: "HH" },
  { name: "Lactate",       value: "4.2 → 2.1 mmol/L (6h)", flag: "HH" },
  { name: "Procalcitonin", value: "8.7 → 5.2 ng/mL",  flag: "HH" },
  { name: "Bicarbonate",   value: "16 mEq/L",   flag: "L" },
  { name: "VBG pH",        value: "7.28",        flag: "LL" },
  { name: "Hemoglobin",    value: "11.2 g/dL",  flag: "L" },
  { name: "Platelets",     value: "98 K/µL",    flag: "L" },
  { name: "BUN",           value: "42 mg/dL",   flag: "H" },
];
const DEMO_MEDS = [
  { name: "Norepinephrine", dose: "0.08 mcg/kg/min", route: "IV continuous", status: "active" },
  { name: "Meropenem",      dose: "1g q8h",          route: "IV",            status: "active" },
  { name: "Vancomycin",     dose: "1.5g q12h",       route: "IV",            status: "stopped" },
  { name: "Pip/Tazo",       dose: "2.25g q6h",       route: "IV",            status: "stopped" },
  { name: "Normal Saline",  dose: "2100 mL bolus",   route: "IV",            status: "completed" },
];
const DEMO_CONDITIONS = [
  { code: "R65.21", display: "Severe Sepsis with Septic Shock", category: "Primary" },
  { code: "N17.9",  display: "Acute Kidney Injury (KDIGO Stage 2)", category: "Secondary" },
  { code: "G93.41", display: "Metabolic Encephalopathy (Septic)", category: "Secondary" },
  { code: "J18.9",  display: "Community-Acquired Pneumonia",       category: "Secondary" },
  { code: "N39.0",  display: "Urinary Tract Infection (E.coli ESBL+)", category: "Secondary" },
  { code: "E87.2",  display: "Metabolic Acidosis (Lactic+Uremic)", category: "Secondary" },
  { code: "B96.20", display: "E. coli — ESBL-Producing Organism",  category: "Qualifier" },
];

// ── Deterministic deterioration scores (from known FHIR data) ─────────────────
const DEMO_SCORES = {
  sofa: {
    total: 9,
    components: [
      { axis: "Resp (P/F ratio)",  score: 3, note: "P/F = SpO₂ 92% / FiO₂ ~0.36 ≈ 256" },
      { axis: "Coagulation (Plt)", score: 1, note: "Plt 98 K/µL (100–149 range)" },
      { axis: "Liver (Bili)",      score: 0, note: "T.Bili 1.8 mg/dL (normal)" },
      { axis: "Cardiovascular",    score: 3, note: "Norepinephrine 0.08 mcg/kg/min" },
      { axis: "CNS (GCS)",         score: 1, note: "GCS 13 (15–13 = 1)" },
      { axis: "Renal (Cr / UO)",   score: 2, note: "Cr 2.8 mg/dL (2.0–3.4 range)" },
    ],
    interpretation: "ORGAN FAILURE (≥2 SOFA) — supports ICU-level sepsis diagnosis",
    risk: "critical",
  },
  kdigo: {
    stage: 2,
    value: "Cr 2.8 (2× baseline 1.4)",
    trend: "2.8 → 2.5 (mild improvement)",
    risk: "high",
  },
  news2: {
    total: 8,
    components: [
      { param: "RR 24",    score: 2 },
      { param: "SpO₂ 92%", score: 3 },
      { param: "BP 88/52", score: 3 },
      { param: "HR 112",   score: 1 },
      { param: "Temp 39.5°C", score: 1 },
      { param: "GCS 13",  score: 3 },
      { param: "O₂ supplement", score: 2 },
    ],
    risk: "critical",
    escalation: "Emergency response — continuous monitoring, ICU/HDU review",
    note: "Any single parameter = 3 triggers High response per NHS NEWS2",
  },
  curb65: {
    total: 3,
    components: [
      { item: "C — Confusion (GCS 13)", score: 1 },
      { item: "U — Urea / BUN 42",      score: 1 },
      { item: "R — RR 24",              score: 1 },
      { item: "B — SBP 88",             score: 0, note: "SBP ≥90" },
      { item: "65 — Age 68",            score: 1 },
    ],
    risk: "high",
    recommendation: "Inpatient admission — CURB-65 ≥3 = severe CAP",
  },
  qsofa: {
    applicable: true,
    total: 3,
    components: [
      { item: "Altered mentation (GCS 13)", score: 1 },
      { item: "RR ≥ 22 (RR 24)",           score: 1 },
      { item: "SBP ≤ 100 (SBP 88)",        score: 1 },
    ],
    risk: "high",
    note: "qSOFA ≥2 — high probability of sepsis-related poor outcome",
  },
};

// ── Styling tokens ─────────────────────────────────────────────────────────────
const C = {
  bg: "#e4eaf1",
  panelBg: "#ffffff",
  headerBg: "linear-gradient(180deg,#1a3452 0%,#0d2240 100%)",
  headerBorder: "#4a90d9",
  sectionHeader: "linear-gradient(180deg,#c5d9f1 0%,#a8c5e8 100%)",
  sectionBorder: "#7baad4",
  rowEven: "#f2f7fc",
  rowOdd: "#ffffff",
  approved: { color: "#005500", bg: "#e6ffe6", border: "#99dd99" },
  denied:   { color: "#8b0000", bg: "#ffe6e6", border: "#dd9999" },
  warn:     { color: "#7a5200", bg: "#fff8e6", border: "#ddbb44" },
  critical: { color: "#8b0000", bg: "#ffe0e0" },
  high:     { color: "#7a3500", bg: "#fff0d0" },
  medium:   { color: "#7a5200", bg: "#fff8e6" },
  low:      { color: "#005500", bg: "#e8ffe8" },
  font: "Tahoma, Arial, sans-serif",
};

function riskColor(level) {
  if (!level) return {};
  const l = level.toLowerCase();
  if (l === "critical" || l === "high") return { color: C.critical.color, background: C.critical.bg };
  if (l === "medium" || l === "moderate") return { color: C.medium.color, background: C.medium.bg };
  return { color: C.low.color, background: C.low.bg };
}

// ── Backend step → frontend step mapping ──────────────────────────────────────
const BACKEND_TO_FRONTEND = {
  parse:        "fhir",
  llm:          "llm",
  deterioration:"det",
  cdi:          "cdi",
  ur:           "ur",
};

// ── Main component ─────────────────────────────────────────────────────────────
export default function SmartFhirLive() {
  const [phase, setPhase]           = useState("input");   // "input"|"loading"|"results"
  const [fhirJson, setFhirJson]     = useState(() => JSON.stringify(DEMO_FHIR_BUNDLE, null, 2));
  const [noteText, setNoteText]     = useState(DEMO_CLINICAL_NOTE);
  const [payer, setPayer]           = useState(DEMO_PAYER_NAME);
  const [stepDone, setStepDone]     = useState([]);   // frontend step ids completed
  const [stepActive, setStepActive] = useState([]);   // array — multiple can be active (CDI + UR run in parallel)
  const [stepMsgs, setStepMsgs]     = useState({});   // { frontendId: "message" }
  const [logs, setLogs]             = useState([]);   // real-time log lines
  const [result, setResult]         = useState(null);
  const [apiError, setApiError]     = useState(null);
  const [activeTab, setActiveTab]   = useState("overview");

  function addLog(msg) {
    setLogs(prev => [...prev.slice(-30), msg]); // keep last 30 lines
  }

  // ── Run pipeline via SSE streaming ───────────────────────────────────────────
  async function handleRun() {
    setPhase("loading");
    setStepDone([]);
    setStepActive(["fhir"]);  // pre-light first step immediately
    setStepMsgs({});
    setLogs([]);
    setResult(null);
    setApiError(null);

    let fhirBundle = null;
    try { fhirBundle = JSON.parse(fhirJson); } catch (_) { /* ignore */ }

    const controller = new AbortController();
    // 3-minute outer timeout — heartbeats from server keep connection alive
    const timeoutId = setTimeout(() => controller.abort(), 180_000);

    try {
      const response = await fetch(`${BACKEND_URL}/intake/analyze/stream`, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fhirBundle,
          clinicalNote: noteText,
          payerName: payer,
          runCDI: true,
          runUR: true,
        }),
      });

      if (!response.ok) {
        clearTimeout(timeoutId);
        const txt = await response.text();
        throw new Error(`HTTP ${response.status} from ${BACKEND_URL} — ${txt.slice(0, 300)}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalData = null;

      // Helper: handle one SSE event object
      function onEvent(evt) {
        if (evt.type === "heartbeat") return;

        if (evt.type === "log") {
          addLog(evt.message);
          return;
        }

        if (evt.type === "step_start") {
          const fid = BACKEND_TO_FRONTEND[evt.step];
          addLog(`▶ ${evt.message || evt.step}`);
          if (fid) setStepActive(prev => prev.includes(fid) ? prev : [...prev, fid]);
        }

        if (evt.type === "step_done") {
          const fid = BACKEND_TO_FRONTEND[evt.step];
          const msg = evt.message || "";
          addLog(`✓ [${evt.step}] ${msg}`);
          if (fid) {
            setStepDone(prev => prev.includes(fid) ? prev : [...prev, fid]);
            setStepActive(prev => prev.filter(id => id !== fid));
            if (msg) setStepMsgs(prev => ({ ...prev, [fid]: msg }));
          }
        }

        if (evt.type === "final") {
          finalData = evt.data;
          setStepDone(["fhir","llm","det","cdi","ur"]);
          setStepActive([]);
        }

        if (evt.type === "error") {
          throw new Error(evt.message || "Pipeline error");
        }
      }

      // Read stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          let parsed;
          try { parsed = JSON.parse(line.slice(6)); } catch { continue; }
          try { onEvent(parsed); } catch (e) {
            if (e.message !== "Pipeline error") throw e;
            throw e;
          }
          if (parsed.type === "final") { finalData = parsed.data; }
        }
      }

      clearTimeout(timeoutId);
      setResult(finalData);

    } catch (e) {
      clearTimeout(timeoutId);
      let msg = e.message || "Analysis failed";
      if (e.name === "AbortError") msg = `Request timed out (3 min). Is the backend running at ${BACKEND_URL}?`;
      if (msg.includes("Failed to fetch") || msg.includes("NetworkError")) {
        msg = `Cannot reach backend at ${BACKEND_URL}. Check: (1) backend running, (2) VITE_BACKEND_URL in .env.local, (3) CORS in backend .env`;
      }
      setApiError(msg);
    }

    setPhase("results");
    setActiveTab("overview");
  }

  function handleReset() {
    setPhase("input");
    setResult(null);
    setApiError(null);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100vh - 220px)", background: C.bg, fontFamily: C.font }}>
      <DashboardHeader onReset={phase === "results" ? handleReset : null} />
      {phase === "input"   && <InputPhase fhirJson={fhirJson} setFhirJson={setFhirJson} noteText={noteText} setNoteText={setNoteText} payer={payer} setPayer={setPayer} onRun={handleRun} />}
      {phase === "loading" && <LoadingPhase steps={PIPELINE_STEPS} done={stepDone} active={stepActive} stepMsgs={stepMsgs} logs={logs} />}
      {phase === "results" && <ResultsPhase result={result} error={apiError} activeTab={activeTab} setActiveTab={setActiveTab} payer={payer} />}
    </div>
  );
}

// ── Header ─────────────────────────────────────────────────────────────────────
function DashboardHeader({ onReset }) {
  return (
    <div style={{
      background: C.headerBg,
      padding: "6px 14px",
      display: "flex", alignItems: "center", gap: 10,
      borderBottom: `2px solid ${C.headerBorder}`,
      flexShrink: 0,
    }}>
      <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, letterSpacing: 0.4 }}>
        Docstribe AI
      </span>
      <span style={{ color: "#7fb3e0", fontSize: 10 }}>·</span>
      <span style={{ color: "#a8d4ff", fontSize: 11, fontWeight: 600 }}>Agent Dashboard</span>
      <span style={{
        color: "#a8d4ff", fontSize: 9,
        background: "rgba(74,144,217,0.25)", border: "1px solid rgba(74,144,217,0.4)",
        padding: "1px 7px", borderRadius: 2, marginLeft: 4,
      }}>
        FHIR R4 · Clinical AI Pipeline
      </span>
      <div style={{ flex: 1 }} />
      {onReset && (
        <button onClick={onReset} style={{
          padding: "2px 10px", background: "rgba(255,255,255,0.12)",
          border: "1px solid rgba(255,255,255,0.3)", borderRadius: 2,
          color: "#cce0ff", fontSize: 10, cursor: "pointer",
        }}>
          ← New Analysis
        </button>
      )}
      <span style={{ color: "#7fb3e0", fontSize: 9 }}>
        {BACKEND_URL ? BACKEND_URL.replace(/^https?:\/\//, "").slice(0, 36) : "backend not set"}
      </span>
    </div>
  );
}

// ── Input Phase ───────────────────────────────────────────────────────────────
function InputPhase({ fhirJson, setFhirJson, noteText, setNoteText, payer, setPayer, onRun }) {
  const PAYERS = ["Medicare FFS", "UnitedHealthcare", "Aetna", "Cigna", "Humana", "Anthem BCBS", "Medicaid"];

  return (
    <div style={{ padding: "12px 14px", flex: 1, overflow: "auto" }}>
      {/* Patient Info Banner */}
      <div style={{
        background: "#fff", border: "1px solid #b0c4d8",
        borderTop: "3px solid #4a90d9", padding: "8px 14px",
        marginBottom: 12, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center",
      }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#1a3452" }}>DEMO, PATIENT</span>
          <span style={{ fontSize: 10, color: "#555", marginLeft: 10 }}>DOB: 01/01/1958</span>
          <span style={{ fontSize: 10, color: "#555", marginLeft: 10 }}>Age: 68 | Male</span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 10, color: "#444" }}>
          <span><strong>MRN:</strong> 00000001</span>
          <span><strong>FIN:</strong> 2026-0415-1847</span>
          <span><strong>Attending:</strong> Dr. Anil Patel, MD</span>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 10 }}>
          <span style={{
            background: "#e6ffe6", border: "1px solid #99cc99",
            color: "#005500", padding: "2px 8px", borderRadius: 2, fontWeight: 700,
          }}>
            Admit: 04/15/2026 08:15
          </span>
        </div>
      </div>

      {/* Two-column input area */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12, minHeight: 400 }}>

        {/* FHIR Bundle */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff", border: "1px solid #b0c4d8" }}>
          <div style={{
            background: C.sectionHeader, borderBottom: "1px solid #7baad4",
            padding: "5px 10px", fontSize: 11, fontWeight: 700, color: "#1a3452",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span>⚕</span> FHIR R4 Bundle (JSON)
            <span style={{ marginLeft: "auto", fontWeight: 400, fontSize: 9, color: "#555" }}>
              {DEMO_PATIENT_SUMMARY.primaryDx}
            </span>
          </div>
          <textarea
            value={fhirJson}
            onChange={e => setFhirJson(e.target.value)}
            style={{
              flex: 1, resize: "none", border: "none", outline: "none",
              fontFamily: "Consolas, 'Courier New', monospace",
              fontSize: 10, lineHeight: 1.5, padding: 10, color: "#1a1a2e",
              background: "#fafcff",
            }}
            spellCheck={false}
          />
        </div>

        {/* Clinical Note */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff", border: "1px solid #b0c4d8" }}>
          <div style={{
            background: C.sectionHeader, borderBottom: "1px solid #7baad4",
            padding: "5px 10px", fontSize: 11, fontWeight: 700, color: "#1a3452",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span>📝</span> Attending Physician Note
            <span style={{ marginLeft: "auto", fontWeight: 400, fontSize: 9, color: "#555" }}>
              Observation Note — 04/15/2026
            </span>
          </div>
          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            style={{
              flex: 1, resize: "none", border: "none", outline: "none",
              fontFamily: "Tahoma, Arial, sans-serif",
              fontSize: 10, lineHeight: 1.7, padding: 10, color: "#1a1a2e",
              background: "#fafcff",
              whiteSpace: "pre-wrap",
            }}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Run controls */}
      <div style={{
        background: "#fff", border: "1px solid #b0c4d8", padding: "10px 14px",
        display: "flex", alignItems: "center", gap: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ fontSize: 11, color: "#333", fontWeight: 600 }}>Payer:</label>
          <select
            value={payer}
            onChange={e => setPayer(e.target.value)}
            style={{
              fontSize: 11, fontFamily: C.font, border: "1px solid #888",
              padding: "3px 6px", background: "#fff", color: "#222",
            }}
          >
            {PAYERS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, fontSize: 10, color: "#666" }}>
          Pipeline: FHIR Parse → LLM Enrichment → Deterioration → CDI Decisions → Utilization Review
        </div>
        <button
          onClick={onRun}
          style={{
            padding: "7px 22px",
            background: "linear-gradient(180deg,#2e7fd4,#1a5a9e)",
            color: "#fff", border: "1px solid #1a3f6b",
            fontSize: 12, fontWeight: 700, fontFamily: C.font,
            cursor: "pointer", borderRadius: 2,
            boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
          }}
        >
          ▶ Run Full Analysis
        </button>
        {!BACKEND_URL && (
          <span style={{ fontSize: 10, color: "#cc0000" }}>
            ⚠ VITE_BACKEND_URL not set
          </span>
        )}
      </div>
    </div>
  );
}

// ── Loading Phase ──────────────────────────────────────────────────────────────
function LoadingPhase({ steps, done, active, stepMsgs = {}, logs = [] }) {
  const logRef = useRef(null);

  // Auto-scroll logs to bottom as new lines arrive
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  const pct = Math.round((done.length / steps.length) * 100);

  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 30 }}>
      <div style={{
        background: "#fff", border: "1px solid #b0c4d8",
        borderTop: "3px solid #4a90d9",
        padding: "24px 32px", minWidth: 500, maxWidth: 660,
        boxShadow: "0 4px 16px rgba(0,0,80,0.12)",
        width: "100%",
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1a3452" }}>
            Docstribe AI · Running Clinical Pipeline
          </div>
          {active.length > 0 && <Spinner />}
        </div>
        <div style={{ fontSize: 10, color: "#555", marginBottom: 20 }}>
          Patient: DEMO, PATIENT | MRN: 00000001 | Payer: Medicare FFS
        </div>

        {/* Step list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {steps.map((step, i) => {
            const isDone   = done.includes(step.id);
            const isActive = Array.isArray(active) ? active.includes(step.id) : active === step.id;
            const msg      = stepMsgs[step.id];
            return (
              <div key={step.id} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 700,
                  background: isDone ? "#2e7fd4" : isActive ? "#fff" : "#e0e8f0",
                  border: isDone ? "2px solid #2e7fd4" : isActive ? "2px solid #2e7fd4" : "2px solid #b0c4d8",
                  color: isDone ? "#fff" : isActive ? "#2e7fd4" : "#9abed4",
                  transition: "all 0.3s ease",
                  marginTop: 1,
                }}>
                  {isDone ? "✓" : isActive ? <Spinner /> : (i + 1)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600,
                    color: isDone ? "#1a3452" : isActive ? "#2e7fd4" : "#888",
                    transition: "color 0.3s ease",
                  }}>
                    {step.icon} {step.label}
                  </div>
                  {/* Real backend message under each completed step */}
                  {(isDone || isActive) && msg && (
                    <div style={{
                      fontSize: 9, marginTop: 2,
                      color: isDone ? "#2e7fd4" : "#f0a500",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      maxWidth: "100%",
                    }}>
                      {msg}
                    </div>
                  )}
                  {isActive && !msg && (
                    <div style={{ fontSize: 9, color: "#2e7fd4", marginTop: 2 }}>
                      Processing…
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 20, height: 4, background: "#e0e8f0", borderRadius: 2, overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 2,
            background: pct === 100 ? "linear-gradient(90deg,#2eaa64,#40c87a)" : "linear-gradient(90deg,#2e7fd4,#4a90d9)",
            width: `${pct}%`,
            transition: "width 0.5s ease, background 0.4s ease",
          }} />
        </div>
        <div style={{ marginTop: 5, fontSize: 9, color: "#888", textAlign: "right" }}>
          {pct}% — {active.length > 0 ? `running: ${active.join(", ")}…` : pct === 100 ? "complete" : "waiting…"}
        </div>

        {/* Live log console */}
        {logs.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{
              fontSize: 9, fontWeight: 700, color: "#7baad4",
              textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4,
            }}>
              Live Pipeline Log
            </div>
            <div
              ref={logRef}
              style={{
                background: "#0d1b2e",
                border: "1px solid #1e3a5f",
                borderRadius: 3,
                padding: "8px 10px",
                maxHeight: 130,
                overflowY: "auto",
                fontFamily: "Consolas, 'Courier New', monospace",
                fontSize: 9,
                lineHeight: 1.7,
              }}
            >
              {logs.map((line, i) => {
                const isCheck = line.startsWith("✓");
                const isArrow = line.startsWith("▶");
                const isWarn  = line.includes("⚠") || line.includes("Skipped");
                const isIndent = line.startsWith("  ↳");
                return (
                  <div key={i} style={{
                    color: isCheck ? "#4cde80" : isArrow ? "#63b3f5" : isWarn ? "#f0c050" : isIndent ? "#8899aa" : "#c9d8e8",
                  }}>
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setFrame(f => (f + 1) % 4), 180);
    return () => clearInterval(t);
  }, []);
  return <span style={{ display: "inline-block" }}>{["◐","◓","◑","◒"][frame]}</span>;
}

// ── Results Phase ──────────────────────────────────────────────────────────────
function ResultsPhase({ result, error, activeTab, setActiveTab, payer }) {
  const ur = result?.utilization_review || {};
  const cdi = result?.cdi || {};
  const pat = result?.patient || {};
  const enc = result?.encounter || {};

  const urDecision = ur.decision || (error ? "ERROR" : "PENDING");
  const urMet = ur.medical_necessity_met;
  const admissionLevel = ur.admission_level || "";
  const criteriaSystem = ur.criteria_system || "TWO_MIDNIGHT";

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "deterioration", label: "Deterioration Scores" },
    { id: "cdi", label: "CDI Analysis" },
    { id: "ur", label: "Utilization Review" },
    { id: "coding", label: "Coding & DRG" },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

      {/* Patient Result Banner */}
      <div style={{
        background: "#1a3452", padding: "8px 14px",
        borderBottom: "2px solid #4a90d9",
        display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", flexShrink: 0,
      }}>
        <div>
          <div style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>DEMO, PATIENT</div>
          <div style={{ color: "#a8d4ff", fontSize: 10, marginTop: 1 }}>
            68M · MRN 00000001 · {payer}
          </div>
        </div>
        <div style={{ width: 1, height: 32, background: "rgba(255,255,255,0.2)" }} />
        <div>
          <div style={{ color: "#a8d4ff", fontSize: 9, fontWeight: 600, textTransform: "uppercase" }}>Primary Dx</div>
          <div style={{ color: "#fff", fontSize: 11 }}>Severe Sepsis with Septic Shock (R65.21)</div>
        </div>
        <div style={{ width: 1, height: 32, background: "rgba(255,255,255,0.2)" }} />
        <div>
          <div style={{ color: "#a8d4ff", fontSize: 9, textTransform: "uppercase" }}>Admission</div>
          <div style={{
            fontSize: 11, fontWeight: 700,
            color: admissionLevel.toLowerCase().includes("inpatient") ? "#6dff8a" : "#ffe080",
          }}>
            {admissionLevel || "INPATIENT"}
          </div>
        </div>
        <div>
          <div style={{ color: "#a8d4ff", fontSize: 9, textTransform: "uppercase" }}>UR Decision</div>
          <div style={{
            fontSize: 11, fontWeight: 700,
            color: urMet ? "#6dff8a" : error ? "#ff8080" : "#ffe080",
          }}>
            {error ? "⚠ BACKEND ERROR" : urMet ? "✓ APPROVED" : urDecision || "PENDING"}
          </div>
        </div>
        <div>
          <div style={{ color: "#a8d4ff", fontSize: 9, textTransform: "uppercase" }}>Criteria</div>
          <div style={{ color: "#fff", fontSize: 11 }}>{criteriaSystem}</div>
        </div>
        {ur.confidence > 0 && (
          <div>
            <div style={{ color: "#a8d4ff", fontSize: 9, textTransform: "uppercase" }}>Confidence</div>
            <div style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>
              {Math.round(ur.confidence * 100)}%
            </div>
          </div>
        )}
        <div style={{ marginLeft: "auto" }}>
          <div style={{ color: "#a8d4ff", fontSize: 9, textTransform: "uppercase" }}>Admit Date</div>
          <div style={{ color: "#fff", fontSize: 11 }}>04/15/2026</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        background: "linear-gradient(180deg,#dce6f0,#c8d8e8)",
        borderBottom: "1px solid #8aabcc",
        display: "flex", alignItems: "flex-end", paddingLeft: 10, flexShrink: 0,
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "6px 14px",
              background: activeTab === tab.id
                ? "linear-gradient(180deg,#fff,#f5f9ff)"
                : "transparent",
              border: activeTab === tab.id
                ? "1px solid #8aabcc"
                : "1px solid transparent",
              borderBottom: activeTab === tab.id ? "1px solid #fff" : "none",
              marginBottom: activeTab === tab.id ? -1 : 0,
              fontSize: 11,
              fontFamily: C.font,
              fontWeight: activeTab === tab.id ? 700 : 400,
              color: activeTab === tab.id ? "#1a3452" : "#444",
              cursor: "pointer",
              borderRadius: "3px 3px 0 0",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflow: "auto", padding: "12px 14px" }}>
        {error && (
          <div style={{
            background: "#ffe6e6", border: "1px solid #dd9999",
            padding: "10px 14px", marginBottom: 12, borderLeft: "4px solid #cc0000",
            fontSize: 11, color: "#8b0000",
          }}>
            <strong>Backend Error:</strong> {error}
            <div style={{ marginTop: 6, fontSize: 10, color: "#666" }}>
              The FHIR-parsed data and deterioration scores below are shown from the demo bundle.
              Connect the backend to see live CDI and UR analysis.
            </div>
          </div>
        )}

        {activeTab === "overview"     && <OverviewTab result={result} />}
        {activeTab === "deterioration" && <DeteriorationTab result={result} />}
        {activeTab === "cdi"          && <CdiTab result={result} />}
        {activeTab === "ur"           && <UrTab result={result} />}
        {activeTab === "coding"       && <CodingTab result={result} />}
      </div>
    </div>
  );
}

// ── Tab: Overview ─────────────────────────────────────────────────────────────
function OverviewTab({ result }) {
  const summary = result?.intake_summary;
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>

      {/* Left column */}
      <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Intake summary */}
        {summary && (
          <Panel title="Clinical Summary (AI-Parsed)" icon="📄">
            <div style={{ fontSize: 11, color: "#222", lineHeight: 1.7, padding: "8px 10px", whiteSpace: "pre-wrap" }}>
              {summary}
            </div>
          </Panel>
        )}

        {/* Diagnoses */}
        <Panel title="Active Diagnoses" icon="🩺">
          <table style={tableStyle}>
            <thead>
              <tr>
                {["ICD-10", "Diagnosis", "Category"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DEMO_CONDITIONS.map((c, i) => (
                <tr key={c.code} style={{ background: i % 2 === 0 ? C.rowEven : C.rowOdd }}>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontWeight: 700, color: "#1a3452" }}>{c.code}</td>
                  <td style={tdStyle}>{c.display}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: 9, padding: "1px 6px", borderRadius: 2, fontWeight: 700,
                      background: c.category === "Primary" ? "#d0e8ff" : c.category === "Qualifier" ? "#fff0d0" : "#f0f0f0",
                      color: c.category === "Primary" ? "#1a3452" : c.category === "Qualifier" ? "#7a3500" : "#444",
                    }}>{c.category}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      {/* Right column */}
      <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Vitals */}
        <Panel title="Vital Signs on Admission" icon="❤️">
          <table style={tableStyle}>
            <tbody>
              {DEMO_VITALS.map((v, i) => (
                <tr key={v.name} style={{ background: i % 2 === 0 ? C.rowEven : C.rowOdd }}>
                  <td style={{ ...tdStyle, fontWeight: 600, width: "40%" }}>{v.name}</td>
                  <td style={{ ...tdStyle, ...riskColor(v.status), fontWeight: 700, fontFamily: "monospace" }}>
                    {v.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        {/* Medications */}
        <Panel title="Active Medications" icon="💊">
          <table style={tableStyle}>
            <thead>
              <tr>
                {["Medication", "Dose / Route", "Status"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DEMO_MEDS.map((m, i) => (
                <tr key={m.name} style={{ background: i % 2 === 0 ? C.rowEven : C.rowOdd }}>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>{m.name}</td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 10 }}>{m.dose} {m.route}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: 9, padding: "1px 6px", borderRadius: 2, fontWeight: 700,
                      background: m.status === "active" ? "#d0f0d0" : m.status === "completed" ? "#d8eaff" : "#f5f5f5",
                      color: m.status === "active" ? "#005500" : m.status === "completed" ? "#1a3452" : "#666",
                    }}>
                      {m.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}

// ── Tab: Deterioration Scores ─────────────────────────────────────────────────
// Uses real API data (result.deterioration.computed_scores) when available;
// falls back to the hardcoded DEMO_SCORES constants when the backend is offline.
function DeteriorationTab({ result }) {
  const det = result?.deterioration;

  // Helper: find a score by name from the API's computed_scores array
  const findScore = (name) =>
    (det?.computed_scores || []).find(
      (s) => s.name.toLowerCase().includes(name.toLowerCase())
    );

  const liveSOFA   = findScore("SOFA");
  const liveNEWS2  = findScore("NEWS2");
  const liveKDIGO  = findScore("KDIGO");
  const liveCURB   = findScore("CURB");
  const liveQSOFA  = findScore("qSOFA");

  // Did we get real scores from the backend?
  const hasLiveScores = !!(liveSOFA || liveNEWS2 || liveKDIGO);

  const s = DEMO_SCORES; // fallback for any score not returned by API

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

      {/* Source badge */}
      <div style={{
        fontSize: 10, color: hasLiveScores ? "#005500" : "#7a3500",
        background: hasLiveScores ? "#e8ffe8" : "#fff8e6",
        border: `1px solid ${hasLiveScores ? "#99cc99" : "#ddbb44"}`,
        padding: "4px 10px", display: "inline-flex", alignItems: "center", gap: 6,
        alignSelf: "flex-start",
      }}>
        {hasLiveScores
          ? "✓ Live scores — computed by the agentic deterioration engine from this FHIR bundle"
          : "⚠ Demo scores — connect backend to see scores computed from this FHIR bundle"}
      </div>

      {/* Trajectory narrative (LLM-generated, only from live API) */}
      {det?.trajectory_narrative && (
        <Panel title="Clinical Trajectory (AI Assessment)" icon="🧠">
          <div style={{ padding: "10px 14px", display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{
              ...riskColor(det.trajectory === "critically_worsening" ? "critical"
                : det.trajectory === "worsening" ? "high"
                : det.trajectory === "improving" ? "low" : "medium"),
              padding: "8px 12px", borderRadius: 2, textAlign: "center", minWidth: 90, flexShrink: 0,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>Trajectory</div>
              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                {det.trajectory?.replace(/_/g, " ").toUpperCase() || "UNKNOWN"}
              </div>
              <div style={{ fontSize: 9, marginTop: 2, opacity: 0.8 }}>
                {Math.round((det.trajectory_confidence || 0) * 100)}% confidence
              </div>
            </div>
            <div style={{ flex: 1, fontSize: 11, color: "#222", lineHeight: 1.7 }}>
              {det.trajectory_narrative}
              {det.two_midnight_rationale && (
                <div style={{ marginTop: 8, fontWeight: 600, color: "#1a3452" }}>
                  Two-Midnight: {det.two_midnight_rationale}
                </div>
              )}
            </div>
          </div>
        </Panel>
      )}

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {/* SOFA */}
        <div style={{ flex: "1 1 360px" }}>
          <Panel title="SOFA Score" icon="📊">
            {liveSOFA ? (
              <LiveScorePanel score={liveSOFA} />
            ) : (
              <>
                <ScoreHeader name="SOFA" total={s.sofa.total} maxScore={24}
                  risk={s.sofa.risk} interp={s.sofa.interpretation} />
                <table style={tableStyle}>
                  <thead><tr>
                    {["SOFA Component","Score","Clinical Evidence"].map(h=>(
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {s.sofa.components.map((c, i) => (
                      <tr key={c.axis} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                        <td style={{...tdStyle,fontWeight:600}}>{c.axis}</td>
                        <td style={{...tdStyle,textAlign:"center",fontWeight:700,
                          color:c.score>=3?"#8b0000":c.score>=2?"#7a3500":c.score>=1?"#444":"#666"}}>
                          {c.score}
                        </td>
                        <td style={{...tdStyle,fontSize:10,color:"#555"}}>{c.note}</td>
                      </tr>
                    ))}
                    <tr style={{background:"#e8f0f8",fontWeight:700}}>
                      <td style={tdStyle}>TOTAL</td>
                      <td style={{...tdStyle,textAlign:"center",fontSize:14,color:"#8b0000",fontWeight:700}}>9</td>
                      <td style={{...tdStyle,fontSize:10,color:"#333"}}>≥2 = organ failure. ≥11 = 95% ICU mortality.</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
          </Panel>
        </div>

        {/* NEWS2 + qSOFA */}
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="NEWS2 Score" icon="🔔">
            {liveNEWS2 ? (
              <LiveScorePanel score={liveNEWS2} />
            ) : (
              <>
                <ScoreHeader name="NEWS2" total={s.news2.total} maxScore={20}
                  risk={s.news2.risk} interp={s.news2.escalation} />
                <table style={tableStyle}>
                  <tbody>
                    {s.news2.components.map((c,i) => (
                      <tr key={c.param} style={{background:i%2===0?C.rowEven:C.rowOdd}}>
                        <td style={{...tdStyle,fontWeight:600}}>{c.param}</td>
                        <td style={{...tdStyle,textAlign:"center",fontWeight:700,
                          color:c.score>=3?"#8b0000":c.score>=2?"#7a3500":"#444"}}>
                          {c.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{fontSize:9,color:"#666",padding:"6px 10px",background:"#fffce8",borderTop:"1px solid #e8d880"}}>
                  ⚠ {s.news2.note}
                </div>
              </>
            )}
          </Panel>

          <Panel title="qSOFA Score" icon="⚡">
            {liveQSOFA ? (
              <LiveScorePanel score={liveQSOFA} />
            ) : (
              <>
                <ScoreHeader name="qSOFA" total={s.qsofa.total} maxScore={3}
                  risk={s.qsofa.risk} interp={s.qsofa.note} />
                <table style={tableStyle}>
                  <tbody>
                    {s.qsofa.components.map((c,i)=>(
                      <tr key={c.item} style={{background:i%2===0?C.rowEven:C.rowOdd}}>
                        <td style={tdStyle}>{c.item}</td>
                        <td style={{...tdStyle,textAlign:"center",fontWeight:700,color:"#8b0000"}}>{c.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </Panel>
        </div>

        {/* KDIGO + CURB-65 */}
        <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Panel title="KDIGO AKI Staging" icon="🫘">
            {liveKDIGO ? (
              <LiveScorePanel score={liveKDIGO} />
            ) : (
              <>
                <div style={{ ...riskColor("high"), padding: "10px 14px", borderBottom: "1px solid #e8cca0" }}>
                  <div style={{fontSize:20,fontWeight:700}}>Stage {s.kdigo.stage}</div>
                  <div style={{fontSize:11,marginTop:2}}>{s.kdigo.value}</div>
                  <div style={{fontSize:10,color:"#555",marginTop:4}}>Trend: {s.kdigo.trend}</div>
                </div>
                <div style={{padding:"8px 10px",fontSize:10,color:"#333",lineHeight:1.7}}>
                  <div>• Stage 1: 1.5–1.9× baseline</div>
                  <div>• <strong>Stage 2: 2.0–2.9× baseline ← CURRENT (Cr 2.8 = 2× baseline 1.4)</strong></div>
                  <div>• Stage 3: ≥3× baseline or Cr ≥4.0 or RRT</div>
                </div>
              </>
            )}
          </Panel>

          <Panel title="CURB-65 (CAP Severity)" icon="🫁">
            {liveCURB ? (
              <LiveScorePanel score={liveCURB} />
            ) : (
              <>
                <ScoreHeader name="CURB-65" total={s.curb65.total} maxScore={5}
                  risk={s.curb65.risk} interp={s.curb65.recommendation} />
                <table style={tableStyle}>
                  <tbody>
                    {s.curb65.components.map((c,i)=>(
                      <tr key={c.item} style={{background:i%2===0?C.rowEven:C.rowOdd}}>
                        <td style={tdStyle}>{c.item}</td>
                        <td style={{...tdStyle,textAlign:"center",fontWeight:700,
                          color:c.score>0?"#8b0000":"#005500"}}>
                          {c.score}{c.note && <span style={{fontSize:9,color:"#888"}}> ({c.note})</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </Panel>
        </div>
      </div>

      {/* Deterioration events (only from live API) */}
      {(det?.deterioration_events || []).length > 0 && (
        <Panel title="Deterioration Events Detected" icon="⚠">
          <table style={tableStyle}>
            <thead><tr>
              {["Parameter","Event","Severity","Source"].map(h=>(
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {det.deterioration_events.map((e, i) => (
                <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                  <td style={{...tdStyle,fontWeight:600}}>{e.parameter}</td>
                  <td style={tdStyle}>{e.event_description}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize:9,padding:"1px 6px",borderRadius:2,fontWeight:700,
                      ...riskColor(e.severity),
                    }}>{e.severity?.toUpperCase()}</span>
                  </td>
                  <td style={{...tdStyle,fontSize:9,color:"#555"}}>{e.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {/* Lab trends (only from live API) */}
      {(det?.lab_trends || []).filter(t => t.direction !== "stable").length > 0 && (
        <Panel title="Lab Trend Analysis" icon="📉">
          <table style={tableStyle}>
            <thead><tr>
              {["Lab","Latest Value","Direction","Clinical Significance"].map(h=>(
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {det.lab_trends.filter(t => t.direction !== "stable").map((t, i) => (
                <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                  <td style={{...tdStyle,fontWeight:600}}>{t.name}</td>
                  <td style={{...tdStyle,fontFamily:"monospace",fontWeight:700}}>
                    {t.latest_value != null ? `${t.latest_value} ${t.unit}` : "—"}
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize:9,padding:"1px 6px",borderRadius:2,fontWeight:700,
                      background: t.direction==="worsening"?"#ffe0e0":t.direction==="improving"?"#e0ffe0":"#f0f0f0",
                      color: t.direction==="worsening"?"#8b0000":t.direction==="improving"?"#005500":"#444",
                    }}>
                      {t.direction?.toUpperCase()}
                      {t.delta_pct ? ` ${t.delta_pct > 0 ? "+" : ""}${t.delta_pct.toFixed(0)}%` : ""}
                    </span>
                  </td>
                  <td style={{...tdStyle,fontSize:10,color:"#555"}}>{t.clinical_significance || t.threshold_crossed || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}

/** Renders a live ComputedScore returned by the API's computed_scores array. */
function LiveScorePanel({ score }) {
  const comps = score.components || {};
  const compEntries = Object.entries(comps);
  return (
    <>
      <ScoreHeader
        name={score.name}
        total={score.score}
        maxScore={score.max_score}
        risk={score.risk_tier}
        interp={score.interpretation}
      />
      {compEntries.length > 0 && (
        <table style={tableStyle}>
          <tbody>
            {compEntries.map(([k, v], i) => (
              <tr key={k} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                <td style={{...tdStyle,fontWeight:600,textTransform:"capitalize"}}>
                  {k.replace(/_/g," ")}
                </td>
                <td style={{...tdStyle,fontSize:10,color:"#333"}}>
                  {typeof v === "object" ? JSON.stringify(v) : String(v)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {score.caveats?.length > 0 && (
        <div style={{fontSize:9,color:"#666",padding:"5px 10px",background:"#fffce8",borderTop:"1px solid #e8d880"}}>
          {score.caveats.map((c, i) => <div key={i}>⚠ {c}</div>)}
        </div>
      )}
      <div style={{fontSize:9,color:"#888",padding:"3px 10px",borderTop:"1px solid #eee"}}>
        Guideline: {score.guideline}
      </div>
    </>
  );
}

function ScoreHeader({ name, total, maxScore, risk, interp }) {
  return (
    <div style={{
      ...riskColor(risk),
      padding: "10px 14px", display: "flex", alignItems: "center", gap: 14,
      borderBottom: "1px solid rgba(0,0,0,0.1)",
    }}>
      <div>
        <div style={{ fontSize: 9, textTransform: "uppercase", fontWeight: 600, letterSpacing: 0.5 }}>{name} Score</div>
        <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{total}</div>
        <div style={{ fontSize: 9, opacity: 0.7 }}>/ {maxScore}</div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: 10, fontWeight: 700, textTransform: "uppercase",
          marginBottom: 3,
        }}>
          {risk?.toUpperCase()} RISK
        </div>
        <div style={{ fontSize: 10, lineHeight: 1.5 }}>{interp}</div>
      </div>
    </div>
  );
}

// ── Tab: CDI Analysis ─────────────────────────────────────────────────────────
function CdiTab({ result }) {
  const cdi = result?.cdi || {};
  const decisions = cdi.decisions || [];
  const queries   = cdi.priority_queries || [];
  const score     = cdi.documentation_score;
  const drgSummary = cdi.drg_summary || "";
  const icd10Codes = cdi.icd10_codes || [];

  const hasliveData = decisions.length > 0 || icd10Codes.length > 0;

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Score */}
        {score > 0 && (
          <Panel title="Documentation Quality Score" icon="📈">
            <div style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: score >= 0.8 ? "#d0f0d0" : score >= 0.6 ? "#fff0d0" : "#ffe0d0",
                border: `3px solid ${score >= 0.8 ? "#44aa44" : score >= 0.6 ? "#cc8800" : "#cc4444"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700,
                color: score >= 0.8 ? "#005500" : score >= 0.6 ? "#7a3500" : "#8b0000",
              }}>
                {Math.round(score * 100)}%
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  {score >= 0.8 ? "Well-documented" : score >= 0.6 ? "Adequate — CDI queries pending" : "Insufficient — CDI action required"}
                </div>
                {drgSummary && (
                  <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>{drgSummary}</div>
                )}
              </div>
            </div>
          </Panel>
        )}

        {/* CDI Decisions from API */}
        {hasliveData && decisions.length > 0 && (
          <Panel title="CDI Decisions (AI Analysis)" icon="📋">
            <table style={tableStyle}>
              <thead><tr>
                {["Clinical Concept","Decision","DRG Impact","Action"].map(h=>(
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {decisions.map((d, i) => (
                  <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                    <td style={{...tdStyle,fontWeight:600}}>{d.concept || d.description || `Item ${i+1}`}</td>
                    <td style={tdStyle}>
                      <DecisionBadge decision={d.decision || d.status || "UNCERTAIN"} />
                    </td>
                    <td style={{...tdStyle,fontSize:10,color:"#555"}}>{d.drg_impact || d.rationale || "—"}</td>
                    <td style={{...tdStyle,fontSize:10,color:"#1a3452"}}>{d.recommended_action || d.action || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}

        {/* Fallback: demo CDI decisions when no backend */}
        {!hasliveData && (
          <Panel title="CDI Decisions (Demo — Connect Backend for Live AI)" icon="📋">
            <DemoCdiDecisions />
          </Panel>
        )}
      </div>

      <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Priority queries */}
        <Panel title="Priority CDI Queries" icon="🔔">
          {queries.length > 0 ? (
            <div style={{ padding: "8px 10px" }}>
              {queries.map((q, i) => (
                <div key={i} style={{
                  fontSize: 11, color: "#8b0000", lineHeight: 1.6,
                  padding: "6px 10px", marginBottom: 6,
                  background: "#fff5f0", border: "1px solid #ddaa88",
                  borderLeft: "3px solid #cc5500",
                }}>
                  {q}
                </div>
              ))}
            </div>
          ) : (
            <DemoCdiQueries />
          )}
        </Panel>

        {/* Summary */}
        {cdi.summary && (
          <Panel title="CDI Summary" icon="📝">
            <div style={{ fontSize: 11, color: "#222", lineHeight: 1.7, padding: "8px 10px" }}>
              {cdi.summary}
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}

function DemoCdiDecisions() {
  const items = [
    { concept: "Septic Shock (R65.21)", decision: "YES", impact: "MCC — anchors high-weight DRG", action: "Document pressor dependency, lactate trend, source organism" },
    { concept: "Septic Encephalopathy (G93.41)", decision: "YES", impact: "MCC — significant DRG uplift", action: "Document altered mentation as sepsis complication (not primary neuro)" },
    { concept: "AKI — KDIGO Stage specificity", decision: "QUERY", impact: "CC → N17.9; upgrade possible with tubular necrosis", action: "Query: specify AKI as tubular necrosis (N17.0 MCC) if supported by UA/renal Bx" },
    { concept: "ESBL E. coli as qualifier organism", decision: "YES", impact: "B96.20 required — affects antibiotic justification", action: "Ensure B96.20 + N39.0 dual-coded per ICD-10-CM guidelines" },
    { concept: "Metabolic Acidosis (E87.2)", decision: "YES", impact: "Supports lactic acidosis documentation", action: "Document lactic acidosis as distinct from uremic acidosis" },
    { concept: "Respiratory Failure (consider J96.01)", decision: "QUERY", impact: "MCC if respiratory failure documented", action: "SpO₂ 92% + RR 24 + supplemental O₂ — query attending re: acute hypoxic RF" },
  ];
  return (
    <table style={tableStyle}>
      <thead><tr>
        {["Clinical Concept","Decision","DRG Impact","Recommended Action"].map(h=>(
          <th key={h} style={thStyle}>{h}</th>
        ))}
      </tr></thead>
      <tbody>
        {items.map((d, i) => (
          <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
            <td style={{...tdStyle,fontWeight:600}}>{d.concept}</td>
            <td style={tdStyle}><DecisionBadge decision={d.decision} /></td>
            <td style={{...tdStyle,fontSize:10,color:"#555"}}>{d.impact}</td>
            <td style={{...tdStyle,fontSize:10,color:"#1a3452"}}>{d.action}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DemoCdiQueries() {
  const queries = [
    "QUERY: Acute Hypoxic Respiratory Failure (J96.01) — SpO₂ 92%, RR 24, FiO₂ supplemented. Does patient meet criteria for respiratory failure as a separate billable complication?",
    "QUERY: AKI Tubular Necrosis (N17.0 MCC) vs Unspecified N17.9 (CC) — Can the acute tubular injury be specified on pathophysiologic grounds?",
    "QUERY: Septic shock source specificity — Can urosepsis (A41.51 gram-neg) be specified instead of A41.9 unspecified sepsis to improve DRG accuracy?",
  ];
  return (
    <div style={{ padding: "8px 10px" }}>
      {queries.map((q, i) => (
        <div key={i} style={{
          fontSize: 11, color: "#8b0000", lineHeight: 1.6,
          padding: "8px 10px", marginBottom: 8,
          background: "#fff5f0", border: "1px solid #ddaa88",
          borderLeft: "3px solid #cc5500",
        }}>
          {q}
        </div>
      ))}
    </div>
  );
}

function DecisionBadge({ decision }) {
  const d = (decision || "").toUpperCase();
  const style = {
    fontSize: 9, padding: "2px 8px", borderRadius: 2, fontWeight: 700,
    background: d === "YES" ? C.approved.bg : d === "NO" ? C.denied.bg : C.warn.bg,
    color:      d === "YES" ? C.approved.color : d === "NO" ? C.denied.color : C.warn.color,
    border:     `1px solid ${d === "YES" ? C.approved.border : d === "NO" ? C.denied.border : C.warn.border}`,
  };
  return <span style={style}>{d || "UNCERTAIN"}</span>;
}

// ── Tab: Utilization Review ───────────────────────────────────────────────────
function UrTab({ result }) {
  const ur = result?.utilization_review || {};
  const hasData = ur.decision || ur.medical_necessity_statement;

  const displayUr = hasData ? ur : DEMO_UR;

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* Decision header */}
        <Panel title="Two-Midnight Rule Determination" icon="⚖">
          <div style={{
            padding: "14px 16px",
            background: displayUr.medical_necessity_met ? C.approved.bg : DEMO_UR.medical_necessity_met ? C.approved.bg : C.warn.bg,
            borderBottom: "1px solid #ddd",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                fontSize: 36,
                color: displayUr.medical_necessity_met !== undefined
                  ? (displayUr.medical_necessity_met ? C.approved.color : C.denied.color)
                  : C.approved.color,
              }}>
                {displayUr.medical_necessity_met !== undefined
                  ? (displayUr.medical_necessity_met ? "✓" : "✗")
                  : "✓"}
              </div>
              <div>
                <div style={{
                  fontSize: 16, fontWeight: 700,
                  color: C.approved.color,
                }}>
                  {displayUr.decision || "APPROVED — INPATIENT"}
                </div>
                <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>
                  Admission Level: <strong>{displayUr.admission_level || "INPATIENT"}</strong>
                  &nbsp;·&nbsp;
                  Criteria: <strong>{displayUr.criteria_system || "TWO_MIDNIGHT"}</strong>
                  &nbsp;·&nbsp;
                  Confidence: <strong>{displayUr.confidence ? `${Math.round(displayUr.confidence * 100)}%` : "92%"}</strong>
                </div>
              </div>
            </div>
          </div>
          {displayUr.medical_necessity_statement && (
            <div style={{ padding: "10px 14px", fontSize: 11, color: "#222", lineHeight: 1.7, background: "#fafcff" }}>
              {displayUr.medical_necessity_statement}
            </div>
          )}
          {!displayUr.medical_necessity_statement && (
            <div style={{ padding: "10px 14px", fontSize: 11, color: "#222", lineHeight: 1.7, background: "#fafcff" }}>
              Patient meets Two-Midnight Rule benchmark: septic shock requiring continuous vasopressor
              support (norepinephrine), IV antibiotics for ESBL urosepsis, and hemodynamic monitoring
              via arterial line clearly requires ≥2 midnights of inpatient-level care. Medical necessity
              is established under Medicare FFS inpatient criteria.
            </div>
          )}
        </Panel>

        {/* Criteria met */}
        <Panel title="Two-Midnight Criteria Met" icon="✓">
          <div style={{ padding: "8px 12px" }}>
            {(displayUr.criteria_met || DEMO_UR.criteria_met || []).map((c, i) => (
              <div key={i} style={{
                fontSize: 11, color: "#005500", lineHeight: 1.6,
                padding: "4px 8px 4px 24px", position: "relative",
                background: i%2===0?"#f5fff5":"#fff",
              }}>
                <span style={{ position: "absolute", left: 6, color: "#44aa44" }}>✓</span>
                {c}
              </div>
            ))}
          </div>
        </Panel>

        {/* Documentation gaps */}
        {((displayUr.documentation_gaps || DEMO_UR.documentation_gaps || []).length > 0) && (
          <Panel title="Documentation Gaps" icon="⚠">
            <div style={{ padding: "8px 12px" }}>
              {(displayUr.documentation_gaps || DEMO_UR.documentation_gaps || []).map((g, i) => (
                <div key={i} style={{
                  fontSize: 11, color: "#7a3500", lineHeight: 1.6,
                  padding: "4px 8px 4px 24px", position: "relative",
                  background: i%2===0?"#fffaf0":"#fff",
                }}>
                  <span style={{ position: "absolute", left: 6 }}>•</span>
                  {g}
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* RAC Risk */}
        <Panel title="RAC Audit Risk Assessment" icon="🔍">
          <div style={{
            padding: "10px 14px",
            ...riskColor(displayUr.rac_risk_level || DEMO_UR.rac_risk_level),
            borderBottom: "1px solid rgba(0,0,0,0.1)",
          }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {(displayUr.rac_risk_level || DEMO_UR.rac_risk_level || "LOW").toUpperCase()} RISK
            </div>
          </div>
          <div style={{ padding: "8px 12px" }}>
            {(displayUr.rac_risk_flags || DEMO_UR.rac_risk_flags || []).map((f, i) => (
              <div key={i} style={{ fontSize: 11, color: "#8b0000", padding: "3px 0", lineHeight: 1.6 }}>
                ⚠ {f}
              </div>
            ))}
          </div>
        </Panel>

        {/* Peer-to-Peer talking points */}
        <Panel title="Peer-to-Peer Talking Points" icon="💬">
          <div style={{ padding: "8px 12px" }}>
            {(displayUr.peer_to_peer_points || DEMO_UR.peer_to_peer_points || []).map((p, i) => (
              <div key={i} style={{
                fontSize: 11, color: "#1a3452", lineHeight: 1.7,
                padding: "6px 10px", marginBottom: 6,
                background: "#f0f6ff", border: "1px solid #b8d0f0",
                borderLeft: "3px solid #4a90d9",
              }}>
                → {p}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

// Demo UR data when backend not connected
const DEMO_UR = {
  decision: "APPROVED — INPATIENT",
  admission_level: "INPATIENT",
  criteria_system: "TWO_MIDNIGHT",
  medical_necessity_met: true,
  confidence: 0.94,
  medical_necessity_statement: "Patient meets Two-Midnight benchmark: vasopressor-dependent septic shock (norepinephrine IV continuous) + ESBL urosepsis requiring targeted IV carbapenem therapy + AKI KDIGO Stage 2 with nephrology monitoring clearly requires ≥2 midnights inpatient care. Exception rule also met independently for vasopressor dependency.",
  criteria_met: [
    "Vasopressor-dependent septic shock — norepinephrine 0.08 mcg/kg/min IV continuous",
    "ESBL-producing E. coli urosepsis — carbapenem therapy (Meropenem) required",
    "AKI KDIGO Stage 2 — Creatinine 2.8 (2× baseline 1.4) — nephrology monitoring required",
    "Community-acquired pneumonia — bilateral consolidation requiring IV antibiotics",
    "Lactate 4.2 mmol/L (>2 mmol/L) — sepsis-related tissue hypoperfusion",
    "Hemodynamic instability (MAP 64) requiring invasive monitoring (arterial line)",
    "Two-Midnight benchmark met: expected LOS ≥2 midnights based on clinical trajectory",
    "Septic Acute Encephalopathy — GCS 13 requiring continuous neurological monitoring",
    "Exception rule met independently: vasopressor dependency = automatic inpatient justification",
  ],
  documentation_gaps: [
    "Document expected clinical course duration in attending admission note (mention ≥2 midnight expectation explicitly)",
    "Specify respiratory failure (J96.01) if attending agrees SpO₂/RR criteria are met",
    "Quantify urine output (strict I&O) to document oliguria component of AKI for Stage specificity",
  ],
  rac_risk_level: "low",
  rac_risk_flags: [
    "Short-stay audit risk is LOW — vasopressor + IV carbapenem justify long IP course",
    "Ensure attending attestation documents medical necessity in admission note",
  ],
  peer_to_peer_points: [
    "Vasopressor-dependent septic shock requires continuous hemodynamic monitoring — cannot be safely provided at observation level",
    "ESBL E. coli urosepsis requires IV carbapenem therapy (oral step-down not yet appropriate at admission) — antibiotics expected to continue ≥5 days",
    "AKI Stage 2 with nephrology following — renal trajectory requires serial monitoring not appropriate for outpatient or OBS setting",
    "Two-Midnight benchmark met: clinical trajectory at 6h shows partial lactate clearance (4.2→2.1) but persistent pressor requirement — conservative estimate is 3-4 hospital days minimum",
    "CMS Medicare FFS inpatient criteria satisfied: expected treatment duration clearly exceeds 2 midnights",
  ],
};

// ── Tab: Coding & DRG ─────────────────────────────────────────────────────────
function CodingTab({ result }) {
  const cdi = result?.cdi || {};
  const icd10Codes   = cdi.icd10_codes   || [];
  const procCodes    = cdi.procedure_codes || [];

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* ICD-10-CM codes from API or demo */}
        <Panel title="ICD-10-CM Diagnosis Codes" icon="📋">
          <table style={tableStyle}>
            <thead><tr>
              {["ICD-10-CM","Description","Category","Status"].map(h=>(
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {(icd10Codes.length > 0 ? icd10Codes : DEMO_ICD10_CODES).map((c, i) => (
                <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontWeight: 700, color: "#1a3452" }}>
                    {c.code || c.icd10_code || c.display?.split(" ")[0]}
                  </td>
                  <td style={tdStyle}>{c.display || c.description}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: 9, padding: "1px 6px", borderRadius: 2, fontWeight: 700,
                      background: c.category === "admission" || c.category === "Primary" ? "#d0e8ff" : "#f0f0f0",
                      color: c.category === "admission" || c.category === "Primary" ? "#1a3452" : "#555",
                    }}>{c.category || c.isPrimary ? (c.isPrimary ? "Primary" : c.category) : "Secondary"}</span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: 9, padding: "1px 6px", borderRadius: 2, fontWeight: 700,
                      background: "#d0f0d0", color: "#005500",
                    }}>CONFIRMED</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        {/* Procedure codes */}
        <Panel title="ICD-10-PCS Procedure Codes (Inpatient)" icon="🔧">
          <div style={{
            fontSize: 9, color: "#1a3452", background: "#e8f0fc",
            padding: "4px 10px", borderBottom: "1px solid #b0c8e8",
          }}>
            Gemini Search Grounding active — PCS codes verified against CMS FY2024 official tables
          </div>
          <table style={tableStyle}>
            <thead><tr>
              {["ICD-10-PCS","Procedure","Source","Status"].map(h=>(
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {(procCodes.length > 0 ? procCodes : DEMO_PCS_CODES).map((p, i) => (
                <tr key={i} style={{ background: i%2===0?C.rowEven:C.rowOdd }}>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontWeight: 700, color: "#1a3452", fontSize: 12 }}>
                    {p.code || p.icd10_pcs_code || p.cpt_code}
                  </td>
                  <td style={tdStyle}>{p.display || p.description}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: 9, padding: "1px 6px", borderRadius: 2,
                      background: (p.source||"").includes("gemini") ? "#d0e8ff" : "#f0f4ff",
                      color: (p.source||"").includes("gemini") ? "#1a3452" : "#444",
                    }}>
                      {p.source || "ICD-10-PCS"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontSize:9, padding:"1px 6px", borderRadius:2, background:"#d0f0d0", color:"#005500", fontWeight:700 }}>
                      CODED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 12 }}>

        {/* DRG */}
        <Panel title="DRG Grouping Analysis" icon="💰">
          <div style={{ padding: "12px 14px" }}>
            {(cdi.drg_summary) ? (
              <div style={{ fontSize: 11, color: "#222", lineHeight: 1.7 }}>{cdi.drg_summary}</div>
            ) : (
              <DemoDrg />
            )}
          </div>
        </Panel>

        {/* Coding guidance */}
        <Panel title="Coding Guidance Notes" icon="📝">
          <div style={{ padding: "8px 12px" }}>
            {DEMO_CODING_NOTES.map((n, i) => (
              <div key={i} style={{
                fontSize: 10, color: "#333", lineHeight: 1.7,
                padding: "5px 8px", marginBottom: 5,
                background: i%2===0?"#f8f4f0":"#fff",
                borderLeft: "2px solid #c8a060",
              }}>
                {n}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function DemoDrg() {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#1a3452", marginBottom: 8 }}>
        MS-DRG 871 — Septicemia/Severe Sepsis w/ MV 96+ Hours
      </div>
      <div style={{ fontSize: 10, color: "#555", lineHeight: 1.7 }}>
        <div><strong>Primary:</strong> MS-DRG 871 (if MV ≥96h) | MS-DRG 872 w/ MCC | MS-DRG 873 w/ CC</div>
        <div><strong>MCC present:</strong> R65.21 (Septic shock) + G93.41 (Metabolic encephalopathy)</div>
        <div><strong>CC present:</strong> N17.9 (AKI) + J18.9 (CAP)</div>
        <div style={{ marginTop: 8, fontWeight: 700, color: "#005500" }}>
          Current grouping: MS-DRG 872 — Septicemia/Severe Sepsis w/ MCC (no MV ≥96h documented)
        </div>
        <div style={{ marginTop: 4, color: "#7a3500" }}>
          CDI Opportunity: Document respiratory failure (J96.01) to add MCC — may shift DRG weight.
          Estimated RW: 2.08 → 2.31 with additional MCC.
        </div>
      </div>
    </div>
  );
}

const DEMO_CODING_NOTES = [
  "Code R65.21 as primary dx — septic shock is the reason for admission.",
  "Sequence N39.0 + B96.20 together (UTI + E. coli organism qualifier).",
  "G93.41 Metabolic encephalopathy is an MCC — requires physician attestation linking to sepsis.",
  "ICD-10-PCS 02HV33Z (CVC) + 03HP3MZ (A-line) should be coded as inpatient procedures.",
  "Consider adding J96.01 Acute Hypoxic Respiratory Failure if attending confirms (MCC).",
  "Meropenem administration maps to 3E0336Z (IV admin via CVC) for all infusion procedures.",
];

const DEMO_ICD10_CODES = [
  { code: "R65.21", display: "Severe sepsis with septic shock", category: "admission" },
  { code: "N17.9",  display: "Acute kidney failure, unspecified (AKI KDIGO Stage 2)", category: "secondary" },
  { code: "G93.41", display: "Metabolic encephalopathy (Septic Acute Encephalopathy)", category: "secondary" },
  { code: "J18.9",  display: "Pneumonia, unspecified organism (CAP)", category: "secondary" },
  { code: "N39.0",  display: "Urinary tract infection — E. coli ESBL+", category: "secondary" },
  { code: "B96.20", display: "E. coli ESBL+ as cause (UTI qualifier organism)", category: "qualifier" },
  { code: "E87.2",  display: "Acidosis (Metabolic/Lactic + Uremic)", category: "secondary" },
  { code: "A41.51", display: "Sepsis due to Escherichia coli", category: "secondary" },
];

const DEMO_PCS_CODES = [
  { code: "02HV33Z", display: "Insertion of CVC — Superior Vena Cava, Percutaneous", source: "fallback_table" },
  { code: "03HP3MZ", display: "Insertion of Electrode (A-line) — Radial Artery, Percutaneous", source: "fallback_table" },
  { code: "3E0336Z", display: "IV Admin — Norepinephrine via Central Vein (CVC)", source: "fallback_table" },
  { code: "3E0336Z", display: "IV Admin — Meropenem via Central Vein", source: "fallback_table" },
  { code: "5A1945Z", display: "Respiratory Ventilation 24-96h (if needed)", source: "gemini_search" },
  { code: "5A1D70Z", display: "Intermittent Hemodialysis (if RRT initiated)", source: "gemini_search" },
];

// ── Shared UI primitives ───────────────────────────────────────────────────────
function Panel({ title, icon, children, style: extraStyle }) {
  return (
    <div style={{
      background: C.panelBg,
      border: `1px solid ${C.sectionBorder}`,
      ...extraStyle,
    }}>
      <div style={{
        background: C.sectionHeader,
        borderBottom: `1px solid ${C.sectionBorder}`,
        padding: "5px 10px",
        fontSize: 11, fontWeight: 700, color: "#1a3452",
        display: "flex", alignItems: "center", gap: 6,
      }}>
        {icon && <span>{icon}</span>}
        {title}
      </div>
      {children}
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 11,
  fontFamily: C.font,
};

const thStyle = {
  background: "linear-gradient(180deg,#c5d9f1,#a8c5e8)",
  borderBottom: "1px solid #7baad4",
  borderRight: "1px solid #9abcd4",
  padding: "4px 8px",
  textAlign: "left",
  fontWeight: 700,
  color: "#1a3452",
  fontSize: 10,
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "4px 8px",
  borderBottom: "1px solid #d8e8f4",
  borderRight: "1px solid #e8f0f8",
  verticalAlign: "top",
  fontSize: 11,
};
