import { useState, useEffect, useRef } from "react";
import SmartFhirLive from "./SmartFhirLive";

// ═══════════════════════════════════════════════════════════════════════════
// CERNER POWERCHART — Faithful Desktop Application Replica
// with Docstribe AI Smart Application Overlay
// ═══════════════════════════════════════════════════════════════════════════

// ─── Clinical patient context — shared across OpenAI calls ──────────────────
const PATIENT_CONTEXT = `
Patient: 68-year-old male. MRN: 00000001. Attending: Dr. Anil Patel, MD.
Admit: 04/15/2026. Payer: Medicare FFS.
Chief complaint: Fever, altered mental status, hypotension x6h.
PMH: Type 2 DM (A1c 8.2), HTN, CKD Stage 3 (baseline Cr 1.4), s/p CABG 2019.

Current clinical picture:
- Vitals: T 103.2°F, HR 118, BP 82/54 (MAP 54 → 62 post-fluids), RR 26, SpO2 91%, GCS 13
- Labs: Lactate 4.2 mmol/L, Creatinine 2.8 (baseline 1.4, KDIGO Stage II AKI), WBC 18.4, Procalcitonin 8.7
- MAR: Norepinephrine 0.08 mcg/kg/min to maintain MAP ≥65, Pip/Tazo 3.375g IV q8h (renal-adjusted), Vancomycin
- Working diagnosis: Septic Shock (R65.21) secondary to UTI (E. coli ESBL+)
- Organ dysfunction: Cardiovascular (vasopressor-dependent), Renal (AKI Stage II), CNS (GCS 13, Metabolic Encephalopathy)
- Expected LOS: 4–6 days. Two-Midnight Rule criteria met. CMS §412.3 applies.
`.trim();

const STEPS = [
  { id: 0, label: "① OBS Note" },
  { id: 1, label: "② AI Reads Chart" },
  { id: 2, label: "③ Status Determination" },
  { id: 3, label: "④ Morning Rounds" },
  { id: 4, label: "⑤ Outcome" },
  { id: 5, label: "⑥ Discharge + Claim" },
];

// ─── Windows-style Title Bar ────────────────────────────────────────────────
function TitleBar() {
  return (
    <div style={{
      background: "linear-gradient(180deg, #3b7dd8 0%, #245ba8 50%, #1a4b8c 100%)",
      padding: "2px 4px", display: "flex", alignItems: "center",
      fontFamily: "Segoe UI, Tahoma, sans-serif", fontSize: 11, color: "#fff",
      height: 22, flexShrink: 0,
    }}>
      <span style={{ marginLeft: 4, fontWeight: 400, textShadow: "1px 1px 1px rgba(0,0,0,0.4)" }}>
        📋 PowerChart - DEMO, PATIENT - 00000001 - Docstribe Demo Hospital
      </span>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", gap: 1 }}>
        {["─", "□", "✕"].map((b, i) => (
          <div key={i} style={{
            width: 20, height: 16, display: "flex", alignItems: "center", justifyContent: "center",
            background: i === 2 ? "#c42b1c" : "rgba(255,255,255,0.1)", borderRadius: 1,
            fontSize: 10, cursor: "pointer", color: "#fff",
          }}>{b}</div>
        ))}
      </div>
    </div>
  );
}

// ─── Classic Menu Bar ───────────────────────────────────────────────────────
function MenuBar() {
  const menus = ["Task", "Chart", "View", "Manage", "Link", "Help"];
  return (
    <div style={{
      background: "#f0f0f0", borderBottom: "1px solid #a0a0a0",
      padding: "1px 2px", display: "flex", alignItems: "center",
      fontFamily: "Segoe UI, Tahoma, sans-serif", fontSize: 11, color: "#1a1a1a",
      height: 20, flexShrink: 0,
    }}>
      {menus.map(m => (
        <div key={m} style={{
          padding: "1px 8px", cursor: "pointer", borderRadius: 2,
        }}
          onMouseEnter={e => e.currentTarget.style.background = "#d0e0f0"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >{m}</div>
      ))}
    </div>
  );
}

// ─── Toolbar with Icon Buttons ──────────────────────────────────────────────
function Toolbar() {
  const buttons = [
    { icon: "📄", tip: "New" }, { icon: "💾", tip: "Save" }, { sep: true },
    { icon: "🖨️", tip: "Print" }, { icon: "📋", tip: "Copy" }, { sep: true },
    { icon: "🔄", tip: "Refresh" }, { icon: "🔍", tip: "Search" }, { sep: true },
    { icon: "👤", tip: "Patient" }, { icon: "📊", tip: "Results" }, { icon: "📝", tip: "Orders" },
    { icon: "💊", tip: "MAR" }, { icon: "📃", tip: "Notes" },
  ];
  return (
    <div style={{
      background: "linear-gradient(180deg, #f8f8f8 0%, #e8e8e8 100%)",
      borderBottom: "1px solid #a0a0a0",
      padding: "2px 4px", display: "flex", alignItems: "center", gap: 1,
      height: 26, flexShrink: 0,
    }}>
      {buttons.map((b, i) => b.sep ? (
        <div key={i} style={{ width: 1, height: 18, background: "#c0c0c0", margin: "0 3px" }} />
      ) : (
        <div key={i} title={b.tip} style={{
          width: 22, height: 20, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, cursor: "pointer", borderRadius: 2, border: "1px solid transparent",
        }}
          onMouseEnter={e => { e.currentTarget.style.border = "1px solid #b0c4de"; e.currentTarget.style.background = "#e0eaf5"; }}
          onMouseLeave={e => { e.currentTarget.style.border = "1px solid transparent"; e.currentTarget.style.background = "transparent"; }}
        >{b.icon}</div>
      ))}
    </div>
  );
}

// ─── Patient Header Banner (Cerner-exact) ───────────────────────────────────
function PatientBanner({ step }) {
  const status = step >= 3 ? "Inpatient" : step >= 2 ? "Pending" : "Observation";
  return (
    <div style={{
      background: "linear-gradient(180deg, #dce8f4 0%, #c4d4e8 100%)",
      borderBottom: "2px solid #7799bb",
      padding: "3px 8px",
      fontFamily: "Tahoma, Segoe UI, sans-serif",
      fontSize: 11, color: "#1a1a1a",
      display: "flex", alignItems: "stretch", gap: 0,
      flexShrink: 0, minHeight: 52,
    }}>
      {/* Name block */}
      <div style={{
        borderRight: "1px solid #9bb0c8", paddingRight: 10, marginRight: 10,
        display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 180,
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#003366", letterSpacing: 0.2 }}>
          DEMO, PATIENT
        </div>
        <div style={{ fontSize: 10, color: "#445566", marginTop: 1 }}>
          DOB: 01/01/1958 &nbsp; Age: 68Y &nbsp; Sex: M
        </div>
      </div>

      {/* Info grid */}
      <div style={{
        display: "grid", gridTemplateColumns: "auto auto auto auto auto",
        gap: "0px 16px", alignItems: "center", flex: 1,
      }}>
        {[
          { label: "MRN:", value: "00000001" },
          { label: "FIN:", value: "2026-0415-1847" },
          { label: "Location:", value: step >= 3 ? "4W-412 Bed A" : "ED Bay 7" },
          { label: "Attending:", value: "Patel, Anil MD" },
          { label: "Admit:", value: "04/15/2026 16:47" },
        ].map(f => (
          <div key={f.label} style={{ display: "flex", gap: 3, alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#445566", fontWeight: 400 }}>{f.label}</span>
            <span style={{ fontSize: 11, color: "#003366", fontWeight: 600 }}>{f.value}</span>
          </div>
        ))}
      </div>

      {/* Status + Payer + Allergy */}
      <div style={{
        display: "flex", flexDirection: "column", gap: 2,
        justifyContent: "center", marginLeft: 10,
      }}>
        <div style={{
          background: step >= 3 ? "#003366" : step >= 2 ? "#b8860b" : "#cc0000",
          color: "#fff", padding: "1px 8px", borderRadius: 2,
          fontSize: 10, fontWeight: 700, textAlign: "center",
        }}>{status}</div>
        <div style={{
          background: "#1d4ed8", color: "#fff", padding: "1px 8px", borderRadius: 2,
          fontSize: 9, fontWeight: 700, textAlign: "center", letterSpacing: 0.2,
        }}>🏥 Medicare FFS</div>
        <div style={{
          background: "#fff0f0", border: "1px solid #cc0000", color: "#cc0000",
          padding: "1px 6px", borderRadius: 2, fontSize: 9, fontWeight: 600, textAlign: "center",
        }}>⚠ ALLERGY: Penicillin</div>
      </div>
    </div>
  );
}

// ─── Left Organizer Tree View (Cerner-exact) ────────────────────────────────
function OrganizerTree({ activeSection, onSelect, step }) {
  const sections = [
    { id: "menu", label: "Menu", icon: "📁", children: [] },
    { id: "allergies", label: "Allergies", icon: "⚠️", children: [] },
    { id: "problems", label: "Problems", icon: "📋", children: [] },
    { id: "doc", label: "Documentation", icon: "📝", indent: false, children: [
      { id: "notes", label: "Clinical Notes" },
      { id: "hpi", label: "H&P" },
      { id: "progress", label: "Progress Notes" },
    ]},
    { id: "orders", label: "Orders", icon: "📃", children: [] },
    { id: "results", label: "Results Review", icon: "📊", children: [
      { id: "labs", label: "Laboratory" },
      { id: "rad", label: "Radiology" },
      { id: "micro", label: "Microbiology" },
    ]},
    { id: "mar", label: "MAR", icon: "💊", children: [] },
    { id: "iview", label: "IView", icon: "📈", children: [] },
    { id: "vitals", label: "Vitals", icon: "❤️", children: [] },
    { id: "sep1", label: "", icon: "", isSep: true },
    { id: "docstribe", label: "CDI Advisor", icon: "🤖", isAI: true, children: [
      { id: "workflow", label: "OBS → Admission Flow" },
      { id: "cdi", label: "CDI Queries", badge: step >= 2 },
      { id: "drg", label: "DRG Engine", badge: step >= 5 },
      { id: "twomid", label: "Two-Midnight", badge: step >= 2 },
      { id: "agents", label: "Agent Dashboard" },
    ]},
  ];

  const [expanded, setExpanded] = useState({ doc: true, results: true, docstribe: true });

  return (
    <div style={{
      width: 180, background: "#f5f5f5",
      borderRight: "2px solid #999",
      fontFamily: "Tahoma, Segoe UI, sans-serif",
      fontSize: 11, color: "#1a1a1a",
      overflowY: "auto", flexShrink: 0,
    }}>
      {/* Organizer header */}
      <div style={{
        background: "linear-gradient(180deg, #e8e8e8 0%, #d0d0d0 100%)",
        borderBottom: "1px solid #999",
        padding: "3px 6px", fontWeight: 700, fontSize: 11, color: "#333",
        display: "flex", alignItems: "center", gap: 4,
      }}>
        <span style={{ fontSize: 12 }}>📂</span> Organizer
      </div>

      {sections.map(s => {
        if (s.isSep) return (
          <div key={s.id} style={{ height: 1, background: "#bbb", margin: "4px 6px" }} />
        );
        const isExp = expanded[s.id];
        const hasChildren = s.children && s.children.length > 0;
        const isSelected = activeSection === s.id;

        return (
          <div key={s.id}>
            <div
              onClick={() => {
                onSelect(s.id);
                if (hasChildren) setExpanded(p => ({ ...p, [s.id]: !p[s.id] }));
              }}
              style={{
                padding: "2px 4px 2px 6px",
                background: isSelected ? "#316ac5" : "transparent",
                color: isSelected ? "#fff" : s.isAI ? "#5b21b6" : "#1a1a1a",
                cursor: "pointer",
                display: "flex", alignItems: "center", gap: 3,
                borderBottom: "1px solid #e0e0e0",
                fontWeight: s.isAI ? 600 : 400,
              }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "#e0eaf5"; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isSelected ? "#316ac5" : "transparent"; }}
            >
              {hasChildren ? (
                <span style={{ fontSize: 8, width: 10, textAlign: "center", color: isSelected ? "#fff" : "#666" }}>
                  {isExp ? "▼" : "►"}
                </span>
              ) : <span style={{ width: 10 }} />}
              <span style={{ fontSize: 11 }}>{s.icon}</span>
              <span style={{ flex: 1 }}>{s.label}</span>
              {s.isAI && step >= 2 && (
                <span style={{
                  width: 6, height: 6, borderRadius: 3,
                  background: "#7c3aed",
                  animation: "pulse 1.5s infinite",
                }} />
              )}
            </div>
            {hasChildren && isExp && s.children.map(c => {
              const cSelected = activeSection === c.id;
              return (
                <div key={c.id}
                  onClick={() => onSelect(c.id)}
                  style={{
                    padding: "2px 4px 2px 32px",
                    background: cSelected ? "#316ac5" : "transparent",
                    color: cSelected ? "#fff" : "#333",
                    cursor: "pointer", fontSize: 11,
                    display: "flex", alignItems: "center", gap: 4,
                    borderBottom: "1px solid #ececec",
                  }}
                  onMouseEnter={e => { if (!cSelected) e.currentTarget.style.background = "#e0eaf5"; }}
                  onMouseLeave={e => { if (!cSelected) e.currentTarget.style.background = cSelected ? "#316ac5" : "transparent"; }}
                >
                  <span style={{ fontSize: 9, color: cSelected ? "#fff" : "#888" }}>📄</span>
                  {c.label}
                  {c.badge && (
                    <span style={{
                      background: "#7c3aed", color: "#fff", fontSize: 8, fontWeight: 700,
                      borderRadius: 6, padding: "0 4px", marginLeft: "auto",
                    }}>NEW</span>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// ─── Windows-style Tabs ─────────────────────────────────────────────────────
function WinTabs({ tabs, active, onChange }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-end",
      background: "#ececec", paddingLeft: 4, paddingTop: 2,
      borderBottom: "1px solid #888",
    }}>
      {tabs.map(t => {
        const isActive = active === t.id;
        return (
          <div key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              padding: "3px 12px 4px 12px",
              background: isActive ? "#fff" : "#d4d4d4",
              border: isActive ? "1px solid #888" : "1px solid #aaa",
              borderBottom: isActive ? "1px solid #fff" : "1px solid #888",
              borderRadius: "3px 3px 0 0",
              marginRight: 1, marginBottom: -1,
              cursor: "pointer",
              fontSize: 11, fontFamily: "Tahoma, Segoe UI, sans-serif",
              color: isActive ? "#000" : "#444",
              fontWeight: isActive ? 600 : 400,
              position: "relative", zIndex: isActive ? 2 : 1,
            }}
          >{t.label}</div>
        );
      })}
    </div>
  );
}

// ─── Content Area Components ────────────────────────────────────────────────

function CernerSection({ title, children }) {
  return (
    <div style={{
      border: "1px solid #aab8c8", borderRadius: 0, marginBottom: 8,
      background: "#fff",
    }}>
      <div style={{
        background: "linear-gradient(180deg, #e8eef5 0%, #cdd8e5 100%)",
        borderBottom: "1px solid #aab8c8",
        padding: "2px 8px", fontWeight: 700, fontSize: 11,
        color: "#003366", fontFamily: "Tahoma, sans-serif",
      }}>{title}</div>
      <div style={{ padding: 6 }}>{children}</div>
    </div>
  );
}

function CernerTable({ headers, rows, flagCol }) {
  return (
    <table style={{
      width: "100%", borderCollapse: "collapse",
      fontFamily: "Tahoma, sans-serif", fontSize: 11,
      border: "1px solid #aab8c8",
    }}>
      <thead>
        <tr style={{ background: "linear-gradient(180deg, #e8eef5 0%, #d4dce8 100%)" }}>
          {headers.map((h, i) => (
            <th key={i} style={{
              padding: "2px 6px", textAlign: "left",
              borderBottom: "1px solid #99aabb", borderRight: "1px solid #c8d4e0",
              color: "#003366", fontSize: 10, fontWeight: 700,
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri} style={{ background: ri % 2 === 0 ? "#fff" : "#f4f7fb" }}>
            {row.map((cell, ci) => {
              const isFlag = flagCol !== undefined && ci === flagCol;
              const flagColor = cell === "HH" || cell === "LL" ? "#cc0000" : cell === "H" ? "#cc6600" : cell === "L" ? "#0066cc" : "#333";
              return (
                <td key={ci} style={{
                  padding: "2px 6px",
                  borderBottom: "1px solid #dde4ec",
                  borderRight: "1px solid #e8edf2",
                  color: isFlag ? flagColor : "#333",
                  fontWeight: isFlag && cell ? 700 : 400,
                  fontFamily: ci === 1 || ci === 3 ? "'Courier New', monospace" : "inherit",
                  fontSize: 11,
                }}>{cell}</td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── Docstribe AI Overlay Panel (mPage-style) ───────────────────────────────
// Redesigned as a Cerner MPage-style module — enterprise look, not futuristic overlay
function DocstribeOverlay({ title, children, priority, module: moduleName }) {
  // module name defaults to "CDI Advisor" — rendered as if it's a built-in Cerner component
  const label = moduleName || "CDI Advisor";
  return (
    <div style={{
      border: "1px solid #a8b8cc",
      borderTop: "2px solid #003366",
      marginBottom: 8, background: "#fff",
      boxShadow: "0 1px 3px rgba(0,0,0,0.10)",
    }}>
      {/* Header — matches Cerner section/MPage style */}
      <div style={{
        background: "linear-gradient(180deg, #d9e4f0 0%, #c8d7e8 100%)",
        borderBottom: "1px solid #8ba4be",
        padding: "3px 8px",
        display: "flex", alignItems: "center", gap: 6,
        fontFamily: "Tahoma, sans-serif",
      }}>
        <span style={{ fontSize: 10, color: "#003366" }}>⬛</span>
        <span style={{ fontWeight: 700, fontSize: 10, color: "#003366" }}>{label}</span>
        <span style={{ color: "#6688aa", fontSize: 9 }}>|</span>
        <span style={{ fontSize: 10, color: "#1a2e42", flex: 1 }}>{title}</span>
        {priority && (
          <span style={{
            width: 7, height: 7, borderRadius: "50%",
            background: priority === "HIGH" ? "#4a90d9" : "#c8a84b",
            display: "inline-block", flexShrink: 0,
          }} />
        )}
        <span style={{
          width: 6, height: 6, borderRadius: 3,
          background: "#4a90d9",
          animation: "pulse 2s infinite", marginLeft: 2,
        }} />
      </div>
      <div style={{
        padding: 8, background: "#f5f8fc",
        fontFamily: "Tahoma, sans-serif", fontSize: 10.5, color: "#1a1a1a",
      }}>
        {children}
      </div>
    </div>
  );
}

// ─── Step Content ───────────────────────────────────────────────────────────

function ContentRouter({ step, setStep, section, globalAnswers, setGlobalAnswers, ipConverted, setIpConverted, mrCdiAnswers, setMrCdiAnswers, cdiAdjudications, setCdiAdjudications }) {
  if (section === "workflow") return <WorkflowContent />;
  if (section === "iview" || section === "vitals") return <IViewContent />;
  if (section === "cdi") return step >= 4 ? <CDI2Content /> : <CDI1Content />;
  if (section === "drg") return <DRGContent step={step} />;
  if (section === "twomid") return <TwoMidnightContent />;
  if (section === "agents") return <SmartFhirLive />;
  if (section === "labs" || section === "results") return <LabsContent />;
  if (section === "orders") return <OrdersContent step={step} />;
  if (section === "notes" || section === "doc") return <NotesContent step={step} />;

  const panels = {
    0: <ObsNoteContent onProceed={() => setStep(1)} />,
    1: <FHIRFeedContent onComplete={() => setStep(2)} />,
    2: <ConvertToIPContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} ipConverted={ipConverted} setIpConverted={setIpConverted} cdiAdjudications={cdiAdjudications} setCdiAdjudications={setCdiAdjudications} />,
    3: <DailyRoundsContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} mrCdiAnswers={mrCdiAnswers} setMrCdiAnswers={setMrCdiAnswers} cdiAdjudications={cdiAdjudications} setCdiAdjudications={setCdiAdjudications} />,
    4: <DRGDashboardContent globalAnswers={globalAnswers} />,
    5: <DischargeContent globalAnswers={globalAnswers} />,
  };
  return panels[step] || <ObsNoteContent />;
}

// Step 0 — ED Triage
function Step0() {
  return (
    <div>
      <CernerSection title="Chief Complaint / Triage Assessment">
        <div style={{ fontSize: 11, lineHeight: 1.7, fontFamily: "Tahoma, sans-serif", color: "#333" }}>
          <strong>CC:</strong> 68yo M presenting with fever, altered mental status, hypotension x6hrs<br />
          <strong>PMH:</strong> Type 2 DM, HTN, CKD Stage 3, s/p CABG 2019<br />
          <strong>Triage Level:</strong> <span style={{ background: "#cc0000", color: "#fff", padding: "0 4px", fontSize: 10, fontWeight: 700 }}>ESI Level 2</span>
        </div>
      </CernerSection>

      <CernerSection title="Vital Signs">
        <CernerTable
          headers={["Parameter", "Value", "Normal Range", "Flag"]}
          rows={[
            ["Temperature", "103.2 °F", "97.8-99.1 °F", "HH"],
            ["Heart Rate", "118 bpm", "60-100 bpm", "H"],
            ["Blood Pressure", "82/54 mmHg", "90/60-120/80", "L"],
            ["Respiratory Rate", "26 /min", "12-20 /min", "H"],
            ["SpO2", "91%", "95-100%", "L"],
            ["GCS", "13 (E3V4M6)", "15", "L"],
          ]}
          flagCol={3}
        />
      </CernerSection>

      <DocstribeOverlay title="Early Sepsis — Clinical Findings">
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#003366", marginBottom: 4 }}>SIRS Criteria (3/4):</div>
            <div style={{ fontSize: 10, lineHeight: 1.6, color: "#444" }}>
              ✓ Temperature &gt;100.4°F (103.2°F)<br />
              ✓ Heart Rate &gt;90 bpm (118 bpm)<br />
              ✓ Respiratory Rate &gt;20/min (26/min)<br />
              ○ WBC pending
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#003366", marginBottom: 4 }}>qSOFA Score: 2/3</div>
            <div style={{ fontSize: 10, lineHeight: 1.6, color: "#444" }}>
              ✓ Altered mentation (GCS &lt;15)<br />
              ✓ Systolic BP ≤100 mmHg<br />
              ○ RR ≥22 — also met (3/3)
            </div>
          </div>
          <div style={{
            background: "#eff6ff", border: "1px solid #3b82f6", borderRadius: 3,
            padding: 6, minWidth: 160, textAlign: "center",
          }}>
            <div style={{ fontSize: 9, color: "#1e40af", fontWeight: 600 }}>SUGGESTED ACTION</div>
            <div style={{ fontSize: 12, color: "#1e40af", fontWeight: 700, margin: "4px 0" }}>
              SEP-1 Bundle
            </div>
            <div style={{ fontSize: 9, color: "#666" }}>Lactate + Blood Cx STAT<br />Within 3-hour window</div>
          </div>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// Step 1 — Assessment & Labs
function Step1() {
  return (
    <div>
      <CernerSection title="Clinical Notes — H&P (Dr. A. Patel)">
        <pre style={{
          fontFamily: "'Courier New', monospace", fontSize: 11, lineHeight: 1.6,
          color: "#333", background: "#fff", padding: 4, margin: 0,
          whiteSpace: "pre-wrap", border: "1px solid #ddd",
        }}>
{`HPI: 68M p/w fever, AMS, hypotension x6hrs.
PMH: T2DM (A1c 8.2), HTN, CKD3 (baseline Cr 1.4), s/p CABG 2019.
ROS: + chills, rigors, decreased UO. - CP, SOB, cough.

EXAM:
  Gen: Ill-appearing, diaphoretic, oriented x1
  CV: Tachycardic, regular, no murmur
  Pulm: Tachypneic, bibasilar crackles
  Abd: Soft, mild suprapubic tenderness
  Ext: Warm, delayed cap refill ~4sec
  Neuro: GCS 13 (E3V4M6)

A/P: Sepsis likely secondary to UTI vs PNA.
     Initiated SEP-1 bundle.
     IVF 30cc/kg bolus started.`}
        </pre>
      </CernerSection>

      <CernerSection title="Results Review — STAT Labs">
        <CernerTable
          headers={["Test", "Result", "Units", "Reference", "Flag"]}
          rows={[
            ["WBC", "18.4", "K/µL", "4.5-11.0", "H"],
            ["Lactate", "4.2", "mmol/L", "0.5-2.0", "HH"],
            ["Procalcitonin", "8.7", "ng/mL", "<0.5", "HH"],
            ["Creatinine", "2.8", "mg/dL", "0.7-1.3", "H"],
            ["BUN", "42", "mg/dL", "7-20", "H"],
            ["Glucose", "242", "mg/dL", "70-100", "H"],
            ["Potassium", "5.4", "mEq/L", "3.5-5.0", "H"],
            ["Bicarb (CO2)", "16", "mEq/L", "22-29", "L"],
          ]}
          flagCol={4}
        />
      </CernerSection>

      <DocstribeOverlay title="Documentation Opportunity">
        <div style={{ fontSize: 11, lineHeight: 1.7, color: "#444" }}>
          Current note documents <strong>"Sepsis"</strong>. Chart data — Lactate <strong>4.2 mmol/L</strong> with
          vasopressor-dependent hypotension — may support documenting <strong>Severe Sepsis (R65.20)</strong> or
          <strong> Septic Shock (R65.21)</strong> more specifically in your A&P.<br /><br />
          <span style={{ color: "#555" }}>Adding diagnostic specificity improves DRG grouping accuracy — "Septic Shock" reflects higher clinical acuity and ensures documentation matches the level of care being provided (DRG 871 → 870).</span>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// Step 2 — CDI Query #1
function Step2() { return <CDI1Content />; }

function CDI1Content() {
  return (
    <div>
      <DocstribeOverlay title="Suggested documentation · Dr. A. Patel · Enc 2026-0415-1847">
        <div style={{ fontSize: 10, color: "#555", lineHeight: 1.6, marginBottom: 10 }}>
          Your note describes the clinical signals. Based on those signals and chart data,
          these diagnoses can now be formally documented. Each is directly supported by
          what is already in the chart.
        </div>

        <ScenarioCard
          code="R65.21" desc="Septic Shock" type="MCC"
          fromNote={<>Your note documents: <em>"fever, hypotension MAP 54, vasopressor initiated"</em></>}
          inChart="Lactate 4.2 mmol/L · qSOFA 3/3 · Norepi 0.08 mcg/kg/min · MAP 54 despite 30 mL/kg IVF"
          suggested="Septic Shock (R65.21) — vasopressor-dependent hypotension despite adequate resuscitation. Norepinephrine 0.08 mcg/kg/min to maintain MAP ≥65. Lactate 4.2 mmol/L. Sepsis-3 criteria met."
          drgNote="Formalises the clinical picture — signals already in your note support this diagnosis"
        />
        <ScenarioCard
          code="N17.9" desc="Acute Kidney Injury, Stage II" type="CC"
          fromNote={<>Your note documents: <em>"elevated creatinine, Cr 2.8 (baseline 1.4)"</em></>}
          inChart="Cr 2.8 from baseline 1.4 — 100% rise in 48h · KDIGO Stage II threshold met · UO 15 mL/hr"
          suggested="Acute Kidney Injury, Stage II (N17.9) — creatinine 2.8 from baseline 1.4 (KDIGO Stage II). Prerenal etiology, monitoring with resuscitation. Pip/Tazo renally dose-adjusted."
          drgNote="Formally names what is already present in the chart — staging is required for accurate coding"
        />
        <ScenarioCard
          code="G93.41" desc="Metabolic Encephalopathy" type="MCC"
          fromNote={<>Your note documents: <em>"altered mental status, GCS 13, oriented ×1"</em></>}
          inChart="GCS 13 · oriented ×1 · No sedation on MAR · CT head: no structural cause"
          suggested="Metabolic Encephalopathy (G93.41) — GCS 13, oriented ×1. CT head negative. No sedating medications. Consistent with metabolic cause in the setting of acute illness."
          drgNote="Converts an observed finding into a codeable, documented diagnosis"
        />

        <div style={{ fontSize: 9.5, color: "#888", marginTop: 6, fontStyle: "italic" }}>
          To respond to these suggestions, open the Status Determination section.
        </div>
      </DocstribeOverlay>
    </div>
  );
}

function ScenarioCard({ code, desc, type, fromNote, inChart, suggested, drgNote }) {
  const [expanded, setExpanded] = useState(false);
  const typeColor = type === "MCC" ? "#7f1d1d" : "#92400e";
  const typeBg = type === "MCC" ? "#fee2e2" : "#fef3c7";
  return (
    <div style={{
      border: "1px solid #e5e7eb", marginBottom: 8,
      background: "#fff", borderRadius: 3,
    }}>
      {/* Card header */}
      <div style={{
        padding: "6px 10px", borderBottom: "1px solid #f3f4f6",
        display: "flex", alignItems: "center", gap: 6,
      }}>
        <span style={{ fontFamily: "Courier New", fontSize: 9.5, fontWeight: 700, color: "#003366" }}>{code}</span>
        <span style={{ fontSize: 10, color: "#222", flex: 1 }}>{desc}</span>
        <span style={{ background: typeBg, color: typeColor, fontSize: 8, fontWeight: 700, padding: "1px 5px", borderRadius: 2 }}>{type}</span>
      </div>
      {/* Evidence rows */}
      <div style={{ padding: "6px 10px 4px 10px" }}>
        <div style={{ fontSize: 9.5, color: "#374151", marginBottom: 4, lineHeight: 1.5 }}>
          <span style={{ fontWeight: 600, color: "#003366" }}>From your note: </span>{fromNote}
        </div>
        <div style={{ fontSize: 9.5, color: "#374151", marginBottom: 5, lineHeight: 1.5 }}>
          <span style={{ fontWeight: 600, color: "#003366" }}>Also in chart: </span>
          <span style={{ color: "#555" }}>{inChart}</span>
        </div>
        {expanded && (
          <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 2, padding: "5px 8px", marginBottom: 5 }}>
            <div style={{ fontSize: 8.5, color: "#059669", fontWeight: 600, marginBottom: 2 }}>Suggested note addition:</div>
            <div style={{ fontFamily: "Courier New", fontSize: 9.5, color: "#065f46", lineHeight: 1.6 }}>{suggested}</div>
            <div style={{ fontSize: 8, color: "#888", marginTop: 3, fontStyle: "italic" }}>{drgNote}</div>
          </div>
        )}
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <CernerBtn onClick={() => setExpanded(e => !e)}>
            {expanded ? "Hide preview" : "Preview addition"}
          </CernerBtn>
          <span style={{ fontSize: 9, color: "#9ca3af" }}>or respond in Status Determination →</span>
        </div>
      </div>
    </div>
  );
}

// Step 3 — Two-Midnight Rule
function Step3() { return <TwoMidnightContent />; }

function TwoMidnightContent() {
  const [attestSigned, setAttestSigned] = useState(false);
  const [riskInserted, setRiskInserted] = useState(false);

  const criteriaLinked = [
    {
      num: 1, label: "Physician Expectation",
      sources: [
        { label: "Docstribe — clinical progression assessment", color: "#5b21b6", bg: "#f5f3ff" },
      ],
      fromNote: "Based on vasopressor dependency, pending cultures (12–48h), minimum 5-day IV antibiotic course, and AKI monitoring — expected inpatient stay of 4–6 days",
      documented: true,
    },
    {
      num: 2, label: "Medical Necessity",
      sources: [
        { label: "Orders", color: "#065f46", bg: "#f0fdf4" },
        { label: "Physician Note — A&P", color: "#1e40af", bg: "#eff6ff" },
        { label: "MAR", color: "#5b21b6", bg: "#f5f3ff" },
      ],
      fromNote: "\"Pip/Tazo IV started · If MAP <65 → Norepinephrine · SEP-1 bundle initiated\"",
      documented: true,
    },
    {
      num: 3, label: "Severity of Illness",
      sources: [
        { label: "Vitals", color: "#c2410c", bg: "#fff7ed" },
        { label: "Lab: Lactate 4.2 · Cr 2.8", color: "#0e7490", bg: "#ecfeff" },
        { label: "Physician Note — Objective", color: "#1e40af", bg: "#eff6ff" },
      ],
      fromNote: "\"MAP 58, Lactate 4.2, Creatinine 2.8, GCS 13\"",
      documented: true,
    },
    {
      num: 4, label: "Intensity of Service",
      sources: [
        { label: "MAR — Norepi gtt active", color: "#5b21b6", bg: "#f5f3ff" },
        { label: "Orders — q1h vitals, Foley", color: "#065f46", bg: "#f0fdf4" },
        { label: "Physician Note — A&P", color: "#1e40af", bg: "#eff6ff" },
      ],
      fromNote: "\"Vancomycin + Pip/Tazo IV · hourly UO · hemodynamic monitoring\"",
      documented: true,
    },
    {
      num: 5, label: "Risk of Deterioration",
      sources: [
        { label: "Lab: Lactate 4.2 · persistent", color: "#0e7490", bg: "#ecfeff" },
        { label: "MAR — vasopressor-dependent", color: "#5b21b6", bg: "#f5f3ff" },
      ],
      fromNote: null,
      inChart: "Vasopressor dependency persists · AKI Stage II (dialysis risk if untreated) · GCS 13 (airway concern)",
      suggested: "Patient at risk of hemodynamic collapse without inpatient vasopressor management, hemodynamic monitoring, and serial organ function trending.",
    },
    {
      num: 6, label: "Expected Course of Care",
      sources: [
        { label: "Lab Orders — cultures pending", color: "#0e7490", bg: "#ecfeff" },
        { label: "Physician Note — A&P", color: "#1e40af", bg: "#eff6ff" },
      ],
      fromNote: "\"Blood Cx ×2 drawn · 5-7 day antibiotic course · AKI trending q6h\"",
      documented: true,
    },
  ];

  return (
    <div>
      <DocstribeOverlay title="Two-Midnight Rule — Documentation Review">

        {/* Rule reference */}
        <div style={{
          background: "#e8eef5", border: "1px solid #aab8d0", borderLeft: "4px solid #003366",
          padding: "7px 10px", marginBottom: 10,
        }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, color: "#003366", marginBottom: 3 }}>
            CMS §412.3 — Physician's documented expectation is the benchmark
          </div>
          <div style={{ fontSize: 9.5, color: "#2a3a4a", lineHeight: 1.6 }}>
            Medicare covers inpatient admission when the physician <strong>reasonably expects care spanning at least two midnights</strong> — based on medical factors documented in the chart. Below is how your current documentation maps to each criterion.
          </div>
        </div>

        {/* Criteria — note-evidence linked */}
        <div style={{ fontSize: 9.5, color: "#555", marginBottom: 8 }}>
          Rajesh Sharma · Admit 04/15/2026 · reviewed against your H&P and A&P
        </div>
        {criteriaLinked.map(c => (
          <div key={c.num} style={{
            border: `1px solid ${c.documented || riskInserted && c.num === 5 ? "#86efac" : "#e5e7eb"}`,
            marginBottom: 6, background: "#fff", borderRadius: 2,
          }}>
            <div style={{
              padding: "4px 10px", borderBottom: "1px solid #f3f4f6",
              display: "flex", alignItems: "center", gap: 8,
              background: c.documented || (riskInserted && c.num === 5) ? "#f0fdf4" : "#fafafa",
            }}>
              <span style={{
                width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                background: c.documented || (riskInserted && c.num === 5) ? "#059669" : "#d1d5db",
                color: "#fff", fontSize: 9, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {c.documented || (riskInserted && c.num === 5) ? "✓" : c.num}
              </span>
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#1e3a5f" }}>{c.label}</span>
              {!c.documented && !(riskInserted && c.num === 5) && (
                <span style={{ marginLeft: "auto", fontSize: 8.5, color: "#9ca3af", fontStyle: "italic" }}>not yet in note</span>
              )}
            </div>
            <div style={{ padding: "5px 10px 7px 10px" }}>
              {/* Source badges — always shown */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 5 }}>
                {c.sources.map((s, i) => (
                  <span key={i} style={{
                    fontSize: 8, fontWeight: 600, padding: "1px 6px",
                    background: s.bg, color: s.color,
                    border: `1px solid ${s.color}33`,
                    borderRadius: 2, whiteSpace: "nowrap",
                  }}>{s.label}</span>
                ))}
              </div>

              {c.documented ? (
                <div style={{ fontSize: 9.5, color: "#374151", lineHeight: 1.55 }}>
                  <span style={{ fontWeight: 600, color: "#059669" }}>From your note: </span>
                  <span style={{ fontStyle: "italic", color: "#444" }}>{c.fromNote}</span>
                </div>
              ) : riskInserted && c.num === 5 ? (
                <div style={{ fontSize: 9.5, color: "#065f46", lineHeight: 1.55, fontStyle: "italic" }}>
                  ✓ Added to note: "{c.suggested}"
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 9.5, color: "#555", lineHeight: 1.55, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: "#003366" }}>In chart, not yet in note: </span>{c.inChart}
                  </div>
                  <div style={{ background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: 2, padding: "4px 8px", marginBottom: 5 }}>
                    <div style={{ fontSize: 8.5, color: "#92400e", fontWeight: 600, marginBottom: 2 }}>Suggested note addition:</div>
                    <div style={{ fontFamily: "Courier New", fontSize: 9, color: "#78350f", lineHeight: 1.5 }}>{c.suggested}</div>
                  </div>
                  <CernerBtn onClick={() => setRiskInserted(true)}>Insert into note</CernerBtn>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Attestation */}
        <div style={{ background: "#f8f9fa", border: "1px solid #d0d8e4", padding: 8, marginTop: 6 }}>
          <div style={{ fontSize: 9.5, color: "#333", lineHeight: 1.6, marginBottom: 7, fontStyle: "italic", padding: "4px 8px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 2 }}>
            "I expect this patient will require inpatient hospital care spanning at least two midnights based on vasopressor-dependent septic shock with acute kidney injury (Stage II), metabolic encephalopathy, and ongoing IV antimicrobial therapy. Expected LOS: 4–6 days."
          </div>
          <div style={{ fontSize: 8.5, color: "#555", marginBottom: 6 }}>
            If your documentation reflects the clinical picture accurately, you can confirm inpatient admission below.
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <CernerBtn primary={attestSigned} onClick={() => setAttestSigned(true)}>
              {attestSigned ? "✓ Confirmed — Added to H&P" : "Confirm Inpatient Admission"}
            </CernerBtn>
            {!attestSigned && <CernerBtn>Edit note first</CernerBtn>}
          </div>
        </div>

      </DocstribeOverlay>
    </div>
  );
}

// Step 4 — Admission Orders
function Step4() { return <OrdersContent step={4} />; }

function OrdersContent({ step }) {
  return (
    <div>
      <CernerSection title="Orders — Sepsis Admission Order Set">
        {[
          { cat: "Admission", items: [
            "Admit to Internal Medicine — Dr. A. Patel, MD",
            "Status: Inpatient",
            "Condition: Serious",
            "Diagnosis: Severe Sepsis with Acute Organ Dysfunction (R65.20)",
            "Code Status: Full Code",
          ]},
          { cat: "Activity / Nursing", items: [
            "Bedrest with bathroom privileges",
            "Fall precautions",
            "Continuous telemetry monitoring",
            "Vital signs q1h × 24hrs, then q4h if stable",
            "Strict I&O",
            "Foley catheter — monitor UO hourly",
            "Daily weight",
          ]},
          { cat: "IV Fluids", items: [
            "NS 30cc/kg IV bolus (2100mL) — COMPLETED",
            "NS @ 125 mL/hr continuous",
          ]},
          { cat: "Medications", items: [
            "Vancomycin 25mg/kg IV × 1 dose (pharmacy to dose)",
            "Piperacillin-Tazobactam 3.375g IV q8h (CKD/AKI adjusted)",
            "Norepinephrine gtt — if MAP <65 after fluid resuscitation",
            "Insulin sliding scale q6h",
            "Home meds: Hold metformin, continue amlodipine 5mg daily",
          ]},
          { cat: "Labs / Diagnostics", items: [
            "BMP, CBC, Lactate q6h × 24hrs",
            "Blood cultures ×2 (DRAWN — 16:52)",
            "UA + Urine culture",
            "Procalcitonin daily",
            "Chest X-ray PA/Lat",
            "CT Abdomen/Pelvis w/ contrast if renal tolerates",
          ]},
        ].map(sec => (
          <div key={sec.cat} style={{ marginBottom: 6 }}>
            <div style={{
              background: "#e8eef5", padding: "2px 6px",
              fontWeight: 700, fontSize: 10, color: "#003366",
              borderBottom: "1px solid #aab8c8",
            }}>{sec.cat}</div>
            {sec.items.map((item, i) => (
              <div key={i} style={{
                padding: "2px 6px 2px 20px", fontSize: 11,
                borderBottom: "1px solid #f0f0f0",
                display: "flex", alignItems: "center", gap: 4,
                fontFamily: "Tahoma, sans-serif", color: "#333",
              }}>
                <span style={{ color: "#059669", fontSize: 12 }}>☑</span> {item}
              </div>
            ))}
          </div>
        ))}
      </CernerSection>

      <DocstribeOverlay title="Order Optimization & Case Manager Brief">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 10, color: "#003366", marginBottom: 4 }}>OPTIMIZATION ALERTS:</div>
            <div style={{ fontSize: 10, lineHeight: 1.7, color: "#444" }}>
              ⚡ Pip/Tazo dose adjusted for CKD3 + AKI. Document <strong>"renal dose adjustment"</strong>.<br />
              ⚡ If vasopressors initiated → upgrade to <strong>R65.21 (Septic Shock)</strong>.<br />
              ⚡ Metformin held — document <strong>"held due to AKI"</strong> for medical necessity.
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 10, color: "#003366", marginBottom: 4 }}>INTERQUAL CHECK:</div>
            <CernerTable
              headers={["Criterion", "Result"]}
              rows={[
                ["Severity of Illness", "Level 4 — Critical"],
                ["Intensity of Service", "Level 3 — Continuous IV"],
                ["InterQual Criteria", "✅ MET"],
                ["Pre-Auth Status", "Submitted"],
              ]}
            />
          </div>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// Step 5 — CDI Query #2
function Step5() { return <CDI2Content />; }

function CDI2Content() {
  return (
    <div>
      <DocstribeOverlay title="Day 1 — Additional documentation suggestions">
        <div style={{ fontSize: 10, color: "#555", lineHeight: 1.6, marginBottom: 10 }}>
          Overnight results and updated chart data suggest a few additional findings
          that could be more specifically documented in today's progress note.
        </div>

        <ScenarioCard
          code="R65.21" desc="Septic Shock" type="MCC"
          fromNote={<>Your note: <em>"Norepinephrine…vasopressor-dependent"</em></>}
          inChart="Repeat Lactate 3.8 mmol/L · Norepi maintained overnight · MAP >65 on vasopressor"
          suggested="Septic Shock (R65.21) — vasopressor requirement persists on Day 1. Norepinephrine ongoing to maintain MAP ≥65. Lactate trending down (4.2 → 3.8) but still elevated."
          drgNote="Confirms MCC-level grouping (DRG 870)"
        />
        <ScenarioCard
          code="N39.0 + B96.20" desc="UTI source · E. coli ESBL+" type="Specificity"
          fromNote={<>Your note: <em>"likely UTI source"</em></>}
          inChart="Urine culture: E. coli (ESBL+) >100,000 CFU/mL — finalized Day 1 AM"
          suggested="Source: Urinary Tract Infection (N39.0). Organism: E. coli, ESBL-producing (B96.20). Antibiotics de-escalated per sensitivities."
          drgNote="Improves documentation specificity — strengthens payer claim for principal diagnosis"
        />
        <ScenarioCard
          code="E87.2" desc="Metabolic Acidosis" type="CC"
          fromNote={<>Your note: <em>"Bicarb 16 mEq/L" noted in objective section</em></>}
          inChart="VBG: pH 7.28 · Bicarb 16 mEq/L · consistent with non-gap metabolic acidosis"
          suggested="Metabolic Acidosis (E87.2) — in context of septic shock and AKI. VBG pH 7.28, Bicarb 16. Monitoring for resolution with resuscitation."
          drgNote="Adds CC classification — captures documented organ dysfunction"
        />

        <div style={{ fontSize: 9.5, color: "#888", marginTop: 6, fontStyle: "italic" }}>
          These can be addressed in today's progress note or in the discharge summary.
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// Step 6 — DRG Projection
function Step6() { return <DRGContent step={6} />; }

function DRGContent({ step }) {
  return (
    <div>
      <DocstribeOverlay title="Documentation Completeness — DRG Summary">
        <div style={{ fontSize: 10, color: "#555", lineHeight: 1.6, marginBottom: 10 }}>
          Based on what's been added to your note, here's how the clinical complexity is currently captured.
          DRG grouping updates automatically as documentation evolves.
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10,
        }}>
          {[
            { label: "DRG Group", value: "870", sub: "Sepsis w/ MCC · wt 1.8906", color: "#003366" },
            { label: "Diagnoses Captured", value: "9", sub: "from note + chart review", color: "#003366" },
            { label: "Documentation", value: "Complete", sub: "all identified findings addressed", color: "#059669" },
          ].map(k => (
            <div key={k.label} style={{
              border: "1px solid #aab8c8", padding: 6, textAlign: "center", background: "#f8fafc",
            }}>
              <div style={{ fontSize: 9, color: "#666", textTransform: "uppercase" }}>{k.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: k.color, fontFamily: "'Courier New', monospace" }}>{k.value}</div>
              <div style={{ fontSize: 9, color: "#555" }}>{k.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 6 }}>
          DOCUMENTATION STATUS — CAPTURED FROM NOTE
        </div>
        {[
          { code: "R65.21", desc: "Septic Shock",               type: "MCC", status: "in note",    note: "Added via CDI suggestion" },
          { code: "N17.9",  desc: "Acute Kidney Injury, Stage II", type: "CC",  status: "in note",    note: "Added via CDI suggestion" },
          { code: "G93.41", desc: "Metabolic Encephalopathy",   type: "MCC", status: "in note",    note: "Added via CDI suggestion" },
          { code: "E87.2",  desc: "Metabolic Acidosis",         type: "CC",  status: "in note",    note: "Day 1 note update" },
          { code: "N39.0",  desc: "UTI — infection source",     type: "—",   status: "in note",    note: "Culture results documented" },
          { code: "B96.20", desc: "E. coli ESBL+",              type: "—",   status: "in note",    note: "Organism specified" },
          { code: "E11.65", desc: "T2DM with hyperglycemia",    type: "CC",  status: "existing",   note: "H&P comorbidity" },
          { code: "N18.3",  desc: "CKD Stage 3",                type: "CC",  status: "existing",   note: "H&P comorbidity" },
          { code: "I25.10", desc: "CAD, native vessel",         type: "CC",  status: "existing",   note: "H&P comorbidity" },
        ].map((row, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 8, padding: "4px 6px",
            borderBottom: "1px solid #f0f0f0", background: i % 2 === 0 ? "#fff" : "#fafafa",
          }}>
            <span style={{ color: "#059669", fontSize: 11, flexShrink: 0 }}>✓</span>
            <span style={{ fontFamily: "Courier New", fontSize: 9.5, color: "#003366", width: 70, flexShrink: 0 }}>{row.code}</span>
            <span style={{ fontSize: 9.5, color: "#222", flex: 1 }}>{row.desc}</span>
            <span style={{ fontSize: 8, color: row.type === "MCC" ? "#7f1d1d" : row.type === "CC" ? "#92400e" : "#666", fontWeight: 700, width: 28, textAlign: "center" }}>{row.type}</span>
            <span style={{ fontSize: 8.5, color: "#888", fontStyle: "italic", textAlign: "right", width: 100, flexShrink: 0 }}>{row.note}</span>
          </div>
        ))}
      </DocstribeOverlay>
    </div>
  );
}

// Step 7 — Final Summary
function Step7() {
  return (
    <div>
      <DocstribeOverlay title="Encounter Summary — Documentation & Discharge">
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10,
        }}>
          {[
            { label: "Final DRG", value: "870", sub: "Sepsis w/ MCC · wt 1.8906", color: "#003366" },
            { label: "Diagnoses Documented", value: "9", sub: "3 via CDI · 6 existing", color: "#003366" },
            { label: "Denial Risk", value: "Low", sub: "documentation specificity confirmed", color: "#059669" },
          ].map(k => (
            <div key={k.label} style={{ border: "1px solid #aab8c8", padding: 6, textAlign: "center", background: "#f8fafc" }}>
              <div style={{ fontSize: 9, color: "#666", textTransform: "uppercase" }}>{k.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: k.color, fontFamily: "monospace" }}>{k.value}</div>
              <div style={{ fontSize: 9, color: "#555" }}>{k.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 4 }}>
          DOCUMENTATION JOURNEY — KEY MOMENTS
        </div>
        <CernerTable
          headers={["Time", "Event", "Documentation Added", "DRG Status"]}
          rows={[
            ["16:47", "ED Triage", "Sepsis identified · SIRS/qSOFA scored", "DRG 871 baseline"],
            ["17:12", "Chart review", "Documentation opportunity surfaced: severity", "Flagged for review"],
            ["17:20", "CDI suggestions", "Septic Shock, AKI II, Encephalopathy added to note", "DRG → 870"],
            ["17:25", "Admission", "Two-Midnight criteria confirmed · status converted", "Inpatient confirmed"],
            ["Day 2 AM", "Morning rounds", "UTI source, organism, acidosis documented", "DRG 870 complete"],
          ]}
        />

        <div style={{
          background: "#f0fdf4", border: "1px solid #86efac",
          borderRadius: 3, padding: 8, marginTop: 8,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>
            Discharge documentation ready
          </div>
          <div style={{ fontSize: 10, lineHeight: 1.7, color: "#374151" }}>
            All active diagnoses are documented and coded. Discharge summary reflects the full clinical complexity of this septic shock encounter — including organ dysfunction, source organism, and treatment response.
          </div>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// ─── Extra tab content ──────────────────────────────────────────────────────
function LabsContent() {
  return (
    <div>
      <CernerSection title="Results Review — Laboratory">
        <CernerTable
          headers={["Test", "Result", "Units", "Reference", "Flag", "Collected"]}
          rows={[
            ["WBC", "18.4", "K/µL", "4.5-11.0", "H", "04/15 16:52"],
            ["Hemoglobin", "11.2", "g/dL", "13.5-17.5", "L", "04/15 16:52"],
            ["Platelets", "142", "K/µL", "150-400", "L", "04/15 16:52"],
            ["Lactate", "4.2", "mmol/L", "0.5-2.0", "HH", "04/15 16:55"],
            ["Lactate (repeat)", "3.8", "mmol/L", "0.5-2.0", "HH", "04/16 10:00"],
            ["Procalcitonin", "8.7", "ng/mL", "<0.5", "HH", "04/15 17:10"],
            ["Creatinine", "2.8", "mg/dL", "0.7-1.3", "H", "04/15 16:52"],
            ["BUN", "42", "mg/dL", "7-20", "H", "04/15 16:52"],
            ["Glucose", "242", "mg/dL", "70-100", "H", "04/15 16:52"],
            ["Sodium", "134", "mEq/L", "136-145", "L", "04/15 16:52"],
            ["Potassium", "5.4", "mEq/L", "3.5-5.0", "H", "04/15 16:52"],
            ["Bicarb (CO2)", "16", "mEq/L", "22-29", "L", "04/15 16:52"],
            ["pH (VBG)", "7.28", "", "7.35-7.45", "L", "04/15 17:20"],
            ["Urine Cx", "E. coli ESBL+", "", ">100K CFU/mL", "HH", "04/16 08:00"],
          ]}
          flagCol={4}
        />
      </CernerSection>
    </div>
  );
}

function NotesContent({ step }) {
  return (
    <CernerSection title="Documentation — Progress Notes">
      <pre style={{
        fontFamily: "'Courier New', monospace", fontSize: 11, lineHeight: 1.6,
        color: "#333", whiteSpace: "pre-wrap", margin: 0,
      }}>
{`═══════════════════════════════════════
Progress Note — 04/15/2026 17:30
Author: Patel, Anil MD
═══════════════════════════════════════

S: 68M admitted for severe sepsis. Febrile, confused,
   hypotensive on presentation. IVF bolus given in ED.

O: T 103.2F HR 118 BP 82/54 (now 94/62 post-fluids)
   RR 26 SpO2 91% on 2L NC
   WBC 18.4, Lactate 4.2, Cr 2.8, Procal 8.7
   GCS 13, oriented x1

A/P:
1. SEVERE SEPSIS (R65.20) secondary to UTI
   - SEP-1 bundle initiated, 3-hour targets met
   - Vancomycin + Pip/Tazo started
   - If MAP remains <65 → start Norepinephrine
     → will upgrade to Septic Shock (R65.21)

2. ACUTE KIDNEY INJURY (N17.9)
   - Baseline Cr 1.4, now 2.8
   - Likely pre-renal from sepsis
   - Monitor UO, trend Cr q6h

3. METABOLIC ENCEPHALOPATHY (G93.41)
   - GCS 13, sepsis-associated
   - Neuro checks q4h

4. ADMISSION STATUS: INPATIENT
   - Expected LOS: 4-6 days (crosses ≥2 midnights)
   - Two-midnight attestation documented above`}
      </pre>
    </CernerSection>
  );
}

function AgentDashContent({ step }) {
  return (
    <div>
      <DocstribeOverlay title="Agent Dashboard — Real-Time Status">
        <CernerTable
          headers={["Agent", "Status", "Tasks Completed", "Active Task"]}
          rows={[
            ["Triage AI", step >= 0 ? "✅ Complete" : "Idle", "SIRS/qSOFA screening", "—"],
            ["CDI Intelligence", step >= 5 ? "✅ Complete" : step >= 2 ? "🔄 Active" : "Standby", `${step >= 5 ? 6 : step >= 2 ? 3 : 0} queries`, step >= 5 ? "All accepted" : step >= 2 ? "Awaiting response" : "—"],
            ["Admission Agent", step >= 3 ? "✅ Complete" : "Standby", step >= 3 ? "Two-Midnight + InterQual" : "—", step >= 3 ? "Inpatient confirmed" : "—"],
            ["Order Optimizer", step >= 4 ? "✅ Complete" : "Standby", step >= 4 ? "Sepsis set optimized" : "—", step >= 4 ? "CKD dose adj." : "—"],
            ["DRG Engine", step >= 6 ? "✅ Locked" : "🔄 Calculating", `DRG ${step >= 2 ? "870" : "871"}`, step >= 6 ? "$32,200 final" : "Updating..."],
            ["Denial Shield", "🔄 Monitoring", "Pre-claim audit active", "Scanning for gaps"],
          ]}
        />
      </DocstribeOverlay>
    </div>
  );
}

// ─── Shared Helpers ─────────────────────────────────────────────────────────
function QueryBlock({ num, text }) {
  return (
    <div style={{
      padding: "6px 8px", marginBottom: 6,
      borderLeft: "3px solid #7c3aed", background: "#faf7ff",
      fontSize: 11, lineHeight: 1.6, color: "#333",
    }}>
      <span style={{
        background: "#7c3aed", color: "#fff", borderRadius: 2,
        padding: "0 4px", fontSize: 9, fontWeight: 700, marginRight: 4,
      }}>Q{num}</span>
      {text}
    </div>
  );
}

function B({ children }) {
  return <strong style={{ color: "#cc0000" }}>{children}</strong>;
}

function CernerBtn({ primary, children, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "3px 12px",
      background: disabled ? "#e0e0e0" : primary
        ? "linear-gradient(180deg, #4a90d9 0%, #357abd 100%)"
        : "linear-gradient(180deg, #f8f8f8 0%, #e0e0e0 100%)",
      border: disabled ? "1px solid #ccc" : primary ? "1px solid #2a6ab5" : "1px solid #999",
      borderRadius: 2,
      color: disabled ? "#999" : primary ? "#fff" : "#333",
      fontSize: 11, fontWeight: primary ? 600 : 400,
      fontFamily: "Tahoma, sans-serif",
      cursor: disabled ? "default" : "pointer",
      boxShadow: "0 1px 0 rgba(255,255,255,0.2) inset",
    }}>{children}</button>
  );
}

// ─── Live AI status badge ───────────────────────────────────────────────────
// Enterprise status badge — Cerner-style, no futuristic colors
function AIPulse({ label, color }) {
  const cfg = {
    green: { bg: "#e8f4ee", border: "#7ab89a", text: "#1a5c36", dot: "#2e8b57" },
    amber: { bg: "#fdf5e4", border: "#c8a84b", text: "#6b4a00", dot: "#c8830a" },
    blue:  { bg: "#e8eef5", border: "#6688bb", text: "#003366", dot: "#4a7ab5" },
  }[color] || { bg: "#e8eef5", border: "#6688bb", text: "#003366", dot: "#4a7ab5" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: cfg.bg, border: `1px solid ${cfg.border}`, padding: "1px 6px", fontSize: 9, fontFamily: "Tahoma", fontWeight: 700, color: cfg.text }}>
      <span style={{ width: 5, height: 5, borderRadius: 3, background: cfg.dot, animation: "pulse 2s infinite", display: "inline-block" }} />
      {label}
    </span>
  );
}

// ─── iView / Dynamic Documentation Flowsheet ────────────────────────────────
function IViewContent() {
  const [exp, setExp] = useState({ vitals: true, neuro: true, io: false, lines: false });
  const times = ["16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];
  const sections = [
    { id: "vitals", title: "Vital Signs", items: [
      { label: "Temperature (°F)",    vals: ["—","103.2","102.8","102.1","101.6","100.9"], hi: [0,1,1,1,0,0] },
      { label: "Heart Rate (bpm)",     vals: ["—","118","112","106","98","94"],            hi: [0,1,1,1,0,0] },
      { label: "Blood Pressure",       vals: ["—","82/54","88/60","94/62","102/68","108/72"], hi: [0,1,1,0,0,0] },
      { label: "Respiratory Rate",     vals: ["—","26","24","22","20","18"],               hi: [0,1,1,1,0,0] },
      { label: "SpO2 (%)",             vals: ["—","91","93","95","96","97"],               hi: [0,1,1,0,0,0] },
      { label: "MAP (mmHg)",           vals: ["—","63","69","73","79","84"],               hi: [0,1,0,0,0,0] },
    ]},
    { id: "neuro", title: "Neurological / Pain", items: [
      { label: "GCS Total",            vals: ["—","13","13","14","14","15"],               hi: [0,1,1,0,0,0] },
      { label: "GCS — Eyes (E)",       vals: ["—","E3","E3","E3","E4","E4"],              hi: [] },
      { label: "GCS — Verbal (V)",     vals: ["—","V4","V4","V4","V4","V5"],             hi: [] },
      { label: "GCS — Motor (M)",      vals: ["—","M6","M6","M6","M6","M6"],             hi: [] },
      { label: "Orientation",          vals: ["—","×1","×1","×2","×2","×3"],             hi: [] },
      { label: "Pain Level (0–10)",    vals: ["—","6","5","5","4","3"],                   hi: [] },
      { label: "Sedation (RASS)",      vals: ["—","–1","–1","0","0","0"],                 hi: [] },
    ]},
    { id: "io", title: "Intake / Output", items: [
      { label: "IV Fluid In (mL)",     vals: ["—","2100","250","250","250","250"],         hi: [] },
      { label: "Oral In (mL)",         vals: ["—","0","0","0","60","120"],                hi: [] },
      { label: "Urine Out (mL/hr)",    vals: ["—","15","22","45","68","82"],              hi: [0,1,1,0,0,0] },
      { label: "Net Fluid Balance",    vals: ["—","+2085","+2313","+2518","+2700","+2868"], hi: [] },
    ]},
    { id: "lines", title: "Lines / Tubes / Drains", items: [
      { label: "PIV — 18g R AC",       vals: ["—","Inserted","Patent","Patent","Patent","Patent"], hi: [] },
      { label: "Foley Catheter",       vals: ["—","Inserted","Patent","Patent","Patent","Patent"], hi: [] },
      { label: "O₂ Delivery",         vals: ["—","2L NC","2L NC","2L NC","1L NC","RA"],  hi: [] },
      { label: "Vasopressor Gtt",      vals: ["—","—","Norepi started","Norepi 0.08","Norepi 0.06","Norepi 0.04"], hi: [] },
    ]},
  ];
  const thCell = { padding: "3px 6px", fontWeight: 700, color: "#003366", borderRight: "1px solid #aab8c8", fontSize: 10, textAlign: "center" };
  return (
    <div style={{ fontFamily: "Tahoma, sans-serif", fontSize: 11 }}>
      {/* Column header */}
      <div style={{ display: "flex", background: "linear-gradient(180deg, #d4dce8, #c0ccdc)", borderBottom: "2px solid #7799bb", position: "sticky", top: 0, zIndex: 5 }}>
        <div style={{ width: 200, padding: "3px 6px", fontWeight: 700, color: "#003366", borderRight: "1px solid #aab8c8", flexShrink: 0, fontSize: 10 }}>
          Assessment Item
        </div>
        {times.map(t => <div key={t} style={{ flex: 1, ...thCell }}>{t}</div>)}
      </div>

      {sections.map(sec => (
        <div key={sec.id}>
          <div onClick={() => setExp(p => ({ ...p, [sec.id]: !p[sec.id] }))} style={{
            display: "flex", alignItems: "center", cursor: "pointer",
            background: "linear-gradient(180deg, #e8eef5, #cdd8e5)",
            borderBottom: "1px solid #aab8c8", padding: "2px 6px",
          }}>
            <span style={{ fontSize: 9, marginRight: 5, color: "#666" }}>{exp[sec.id] ? "▼" : "►"}</span>
            <span style={{ fontWeight: 700, color: "#003366", fontSize: 11 }}>{sec.title}</span>
          </div>
          {exp[sec.id] && sec.items.map((item, ri) => (
            <div key={ri} style={{ display: "flex", background: ri % 2 === 0 ? "#fff" : "#f4f7fb", borderBottom: "1px solid #e8e8e8" }}>
              <div style={{ width: 200, padding: "2px 6px 2px 18px", color: "#444", borderRight: "1px solid #dde4ec", flexShrink: 0, fontSize: 10 }}>
                {item.label}
              </div>
              {item.vals.map((v, vi) => {
                const flagged = item.hi && item.hi[vi] === 1;
                return (
                  <div key={vi} style={{
                    flex: 1, padding: "2px 4px", textAlign: "center",
                    borderRight: "1px solid #e8edf2",
                    color: flagged ? "#cc0000" : v === "—" ? "#bbb" : "#333",
                    fontWeight: flagged ? 700 : 400,
                    background: flagged ? "#fff0f0" : "transparent",
                    fontSize: 10, fontFamily: "'Courier New', monospace",
                  }}>
                    {v}{flagged ? " *" : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ))}

      <div style={{ marginTop: 8 }}>
        <DocstribeOverlay title="iView Trend Analysis — Hemodynamic Response">
          <div style={{ fontSize: 10, lineHeight: 1.8, color: "#333" }}>
            <span style={{ color: "#059669", fontWeight: 700 }}>✓ BP:</span> Improving 82/54 → 108/72 mmHg (MAP 63 → 84) — adequate response to IVF + Norepinephrine. <br/>
            <span style={{ color: "#059669", fontWeight: 700 }}>✓ UO:</span> Improving 15 → 82 mL/hr — trending toward target ≥0.5 mL/kg/hr. <br/>
            <span style={{ color: "#059669", fontWeight: 700 }}>✓ Neuro:</span> GCS improving 13 → 15, orientation improving ×1 → ×3 — encephalopathy resolving. <br/>
            <span style={{ color: "#b45309", fontWeight: 700 }}>⚠ Gap:</span> Nursing notes not documenting <em>"UO response to vasopressor therapy"</em> or <em>"hemodynamic improvement"</em> — critical for medical necessity / denial defense.
          </div>
        </DocstribeOverlay>
      </div>
    </div>
  );
}

// ─── Physician-facing compact components ────────────────────────────────────

function AIAlertCard({ headline, bullets, subtext, onProceed, proceedLabel = "Proceed →" }) {
  return (
    <div style={{ border: "1px solid #c4b5fd", borderLeft: "4px solid #7c3aed", background: "#faf7ff", padding: "14px 16px", borderRadius: 2 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 16 }}>🤖</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 12, fontWeight: 700, color: "#5b21b6" }}>{headline}</span>
      </div>
      <ul style={{ margin: "0 0 10px 18px", padding: 0 }}>
        {bullets.map((b, i) => (
          <li key={i} style={{ fontFamily: "Tahoma", fontSize: 10.5, color: "#374151", marginBottom: 4, lineHeight: 1.5 }}>{b}</li>
        ))}
      </ul>
      {subtext && <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#6b7280", marginBottom: 10, fontStyle: "italic" }}>{subtext}</div>}
      {onProceed && (
        <button onClick={onProceed} style={{
          background: "linear-gradient(180deg,#7c3aed,#5b21b6)", color: "#fff",
          border: "none", padding: "6px 18px", fontFamily: "Tahoma", fontSize: 10.5,
          fontWeight: 700, cursor: "pointer", letterSpacing: 0.3,
        }}>{proceedLabel}</button>
      )}
    </div>
  );
}

function PhysicianQueryCard({ num, finding, question, onYes, onNo, answered, yesLabel = "Yes, document", noLabel = "No" }) {
  const isYes = answered && !answered.toString().toLowerCase().startsWith("no");
  const isNo  = answered && answered.toString().toLowerCase().startsWith("no");
  if (answered) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: isYes ? "#f0fdf4" : "#f9fafb", border: `1px solid ${isYes ? "#6ee7b7" : "#e5e7eb"}`, marginBottom: 6 }}>
        <span style={{ fontFamily: "Courier New", fontSize: 11, fontWeight: 700, color: "#888", flexShrink: 0 }}>Q{num}</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 10.5, color: isYes ? "#065f46" : "#6b7280", textDecoration: isNo ? "line-through" : "none", flex: 1 }}>
          {isYes ? "✓" : "✗"} {question}
        </span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: isYes ? "#059669" : "#9ca3af", fontWeight: 700, flexShrink: 0 }}>
          {isYes ? "Documented" : "Declined"}
        </span>
      </div>
    );
  }
  return (
    <div style={{ border: "1px solid #e5e7eb", borderLeft: "3px solid #7c3aed", background: "#fff", padding: "12px 14px", marginBottom: 8 }}>
      {finding && <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed", marginBottom: 5, fontWeight: 600 }}>📡 {finding}</div>}
      <div style={{ fontFamily: "Tahoma", fontSize: 11, fontWeight: 600, color: "#111827", marginBottom: 10, lineHeight: 1.5 }}>{question}</div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onYes} style={{
          background: "linear-gradient(180deg,#059669,#047857)", color: "#fff",
          border: "none", padding: "5px 16px", fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, cursor: "pointer",
        }}>{yesLabel}</button>
        <button onClick={onNo} style={{
          background: "linear-gradient(180deg,#f9fafb,#f3f4f6)", color: "#6b7280",
          border: "1px solid #d1d5db", padding: "5px 16px", fontFamily: "Tahoma", fontSize: 10, cursor: "pointer",
        }}>{noLabel}</button>
      </div>
    </div>
  );
}

// ─── STEP 0: OBS Note + SEP-1 Bundle ────────────────────────────────────────
function ObsNoteContent({ onProceed }) {
  // FHIR signals Docstribe pulls from the EHR in real time
  const fhirSignals = [
    { resource: "Observation", code: "Temperature (LOINC 8310-5)", time: "16:31", value: "103.2 °F", flag: "H", sirs: "SIRS #1 — Temp >38.3°C", sirsColor: "#cc0000" },
    { resource: "Observation", code: "Heart Rate (LOINC 8867-4)", time: "16:31", value: "118 bpm", flag: "H", sirs: "SIRS #2 — HR >90", sirsColor: "#cc0000" },
    { resource: "Observation", code: "Respiratory Rate (LOINC 9279-1)", time: "16:31", value: "26 /min", flag: "H", sirs: "SIRS #3 — RR >20", sirsColor: "#cc0000" },
    { resource: "Observation", code: "Blood Pressure (LOINC 55284-4)", time: "16:35", value: "82/54 mmHg · MAP 63", flag: "LL", sirs: "qSOFA #2 — SBP ≤100 · MAP <65 → vasopressor risk", sirsColor: "#cc0000" },
    { resource: "Observation", code: "GCS Total (LOINC 9269-2)", time: "16:40", value: "13 (E3V4M6)", flag: "L", sirs: "qSOFA #1 — Altered mentation", sirsColor: "#d97706" },
    { resource: "Observation", code: "Lactate [Moles/vol] Blood (LOINC 2524-7)", time: "16:55", value: "4.2 mmol/L", flag: "HH", sirs: "Sepsis-3 — Lactate >2 mmol/L · organ hypoperfusion", sirsColor: "#cc0000" },
    { resource: "Observation", code: "Creatinine [Mass/vol] Serum (LOINC 2160-0)", time: "16:58", value: "2.8 mg/dL (baseline 1.4)", flag: "H", sirs: "Organ dysfunction — Cr ×2 baseline · KDIGO AKI Stage II", sirsColor: "#d97706" },
    { resource: "Observation", code: "WBC [#/vol] Blood (LOINC 6690-2)", time: "17:02", value: "18.4 K/µL", flag: "H", sirs: "SIRS #4 — WBC >12,000 · 4/4 SIRS criteria now met", sirsColor: "#cc0000" },
    { resource: "Observation", code: "Procalcitonin (LOINC 75241-0)", time: "17:10", value: "8.7 ng/mL", flag: "HH", sirs: "PCT >2.0 — high specificity for bacterial infection", sirsColor: "#d97706" },
    { resource: "Observation", code: "Urine Output (LOINC 9192-6)", time: "17:20", value: "15 mL/hr ×4h", flag: "L", sirs: "Oliguria — UO <0.5 mL/kg/hr · renal organ dysfunction confirmed", sirsColor: "#d97706" },
  ];

  const sep1 = [
    { item: "Lactate measurement", window: "3-hr", done: false, note: "⚠ Not yet ordered — AI alerting" },
    { item: "Blood cultures ×2 before abx", window: "3-hr", done: false, note: "⚠ Not yet ordered" },
    { item: "Broad-spectrum antibiotics", window: "3-hr", done: false, note: "⚠ Not yet ordered" },
    { item: "IVF 30 mL/kg crystalloid bolus", window: "3-hr", done: false, note: "⚠ Not yet ordered" },
    { item: "Vasopressor if MAP <65", window: "6-hr", done: false, note: "MAP 63 — threshold met, not started" },
    { item: "Repeat lactate if initial >2", window: "6-hr", done: false, note: "Pending initial lactate" },
    { item: "Reassess volume status post-IVF", window: "6-hr", done: false, note: "Pending IVF initiation" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {/* Left: OBS Note — physician's view */}
      <CernerSection title="Observation Note — Patel, Anil MD · 04/15/2026 16:47">
        <pre style={{ fontFamily: "'Courier New', monospace", fontSize: 10, lineHeight: 1.65, color: "#333", whiteSpace: "pre-wrap", margin: 0, border: "1px solid #dde4ec", padding: 6, background: "#fdfdfd" }}>
{`CHIEF COMPLAINT: Fever, confusion, low BP ×6h

HISTORY: 68M, T2DM (A1c 8.2), HTN, CKD3
(baseline Cr 1.4), s/p CABG 2019.
High-grade fever, progressive confusion.
Decreased urine output ×12h. No CP, no SOB.

VITALS: T 103.2°F · HR 118 · BP 82/54
        RR 26 · SpO2 91% RA · GCS 13

EXAM: Ill-appearing, diaphoretic.
  CV: Tachycardic, no murmur
  Pulm: Tachypneic, bibasilar crackles
  Abd: Mild suprapubic tenderness
  Neuro: Oriented ×1, simple commands only

A/P:
1. FEVER — source unclear. Cultures ordered.
2. HYPOTENSION — IVF trial initiated.
3. ALTERED MENTAL STATUS — CT head ordered.
4. ELEVATED CREATININE — Cr 2.8 (baseline 1.4).

STATUS: OBSERVATION — pending workup`}
        </pre>
      </CernerSection>

      {/* Right: Docstribe AI alert */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <AIAlertCard
          headline="⚠ Sepsis Suspected — AI Analysis Complete"
          bullets={[
            "SIRS criteria: 4/4 met (fever · tachycardia · tachypnea · leukocytosis)",
            "MAP 63 mmHg — below 65 threshold · vasopressor risk",
            "Lactate 4.2 mmol/L · GCS 13 · Cr 2.8 (×2 baseline)",
            "Sepsis-3 definition met — 3 organ dysfunctions identified",
          ]}
          subtext="AI reviewed chart vitals and labs. SEP-1 bundle should be initiated."
          onProceed={onProceed}
          proceedLabel="Run AI Chart Review →"
        />
        <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", padding: "10px 12px" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#374151", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>What happens next</div>
          {[
            "AI reads full chart — labs, meds, imaging",
            "Payer identified → correct criteria auto-loaded",
            "Status recommendation presented to you",
          ].map((t, i) => (
            <div key={i} style={{ fontFamily: "Tahoma", fontSize: 10, color: "#555", marginBottom: 4, display: "flex", gap: 6, alignItems: "flex-start" }}>
              <span style={{ color: "#7c3aed", fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span> {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── FHIR Note Summary ───────────────────────────────────────────────────────
function FHIRNoteSummaryContent() {
  const [runKey, setRunKey] = useState(0);
  const [phase, setPhase] = useState(0);       // 0=idle, 1=fetching, 2=summary
  const [fhirFetched, setFhirFetched] = useState(0);
  const [summaryVisible, setSummaryVisible] = useState(0);

  const reset = () => {
    setPhase(0); setFhirFetched(0); setSummaryVisible(0);
    setRunKey(k => k + 1);
  };

  useEffect(() => {
    const t = setTimeout(() => setPhase(1), 1100);
    return () => clearTimeout(t);
  }, [runKey]);

  useEffect(() => {
    if (phase !== 1) return;
    if (fhirFetched < 8) {
      const t = setTimeout(() => setFhirFetched(n => n + 1), 360);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setPhase(2), 550);
    return () => clearTimeout(t);
  }, [phase, fhirFetched]);

  useEffect(() => {
    if (phase === 2 && summaryVisible < 5) {
      const t = setTimeout(() => setSummaryVisible(n => n + 1), 480);
      return () => clearTimeout(t);
    }
  }, [phase, summaryVisible]);

  const NOTE_TEXT =
`PROGRESS NOTE — Day 2 · 04/16/2026 · 09:15
Author: Patel, Anil MD

S: Patient reports feeling slightly better. Less confused.
   Family at bedside. Still requiring supplemental O2.

O: T 100.4°F  HR 96  BP 108/72  RR 20  SpO2 96% on 1L NC
   MAP: 79 mmHg  (Norepi 0.04 mcg/kg/min — weaning)
   GCS 14 (E4V4M6), oriented ×2 (was ×1 on admit)
   Lactate: 2.4 mmol/L  (↓ from 4.2 on admit)
   Creatinine: 2.5 mg/dL  (↓ from 2.8; baseline 1.4)
   Urine Cx: E. coli ESBL+ >100K CFU/mL — sensitivities back
   UO: 68 mL/hr  (improving; was 15 mL/hr on admit)
   Blood Cx ×2: No growth at 24h

A/P:
1. Septic shock — improving. Continue vasopressor wean.
   De-escalate: Vanc + Pip/Tazo → Meropenem per ESBL sensitivities.
2. AKI Stage II — early recovery, Cr trending down.
3. Metabolic Encephalopathy — resolving, GCS improving.
4. UTI (E. coli ESBL+) — primary sepsis source documented.
5. CKD Stage 3 — monitor Cr, trending back toward baseline.`;

  const fhirFetches = [
    { resource: "Encounter (history)", detail: "4 prior encounters loaded — Nov '25 urinary retention flagged as recurrent source", bg: "#fff8e0" },
    { resource: "Condition (active)", detail: "8 active diagnoses + 4 resolved conditions pulled from problem list", bg: "#e8f5e8" },
    { resource: "MedicationRequest (inpatient)", detail: "6 current inpatient orders fetched — Norepi, Meropenem, Insulin SSI, Omeprazole", bg: "#f0e8ff" },
    { resource: "MedicationRequest (home meds)", detail: "7 home meds for reconciliation — Metformin, Lisinopril, Amlodipine, Atorvastatin...", bg: "#f0e8ff" },
    { resource: "AllergyIntolerance", detail: "Penicillin → Rash · Cross-reactivity check run against Pip/Tazo (β-lactam in use)", bg: "#fff0f0" },
    { resource: "Observation (historical)", detail: "Prior labs: Aug '25 + Nov '25 — Cr 1.4 baseline confirmed from nephrology visit", bg: "#f0f4fb" },
    { resource: "Observation (current enc.)", detail: "9 current encounter labs — Lactate, Cr, WBC, Glucose, Procalcitonin trending", bg: "#f0f4fb" },
    { resource: "DiagnosticReport", detail: "CT chest (infiltrates) + urine culture report (ESBL sensitivity panel) loaded", bg: "#f0f4e0" },
  ];

  const labRows = [
    { name: "Lactate (mmol/L)",     h1: "—",    h2: "—",    adm: "4.2 HH", t6: "3.8 H",  t12: "3.4 H", d2: "2.4 H", up: false },
    { name: "Creatinine (mg/dL)",   h1: "1.4",  h2: "1.4",  adm: "2.8 H",  t6: "2.9 H",  t12: "2.7 H", d2: "2.5 H", up: false },
    { name: "WBC (K/µL)",           h1: "7.2",  h2: "8.1",  adm: "18.4 H", t6: "16.2 H", t12: "14.8 H",d2: "12.1 H",up: false },
    { name: "Glucose (mg/dL)",      h1: "165",  h2: "148",  adm: "242 H",  t6: "210 H",  t12: "189 H", d2: "156 H", up: false },
    { name: "Procalcitonin (ng/mL)",h1: "—",    h2: "—",    adm: "8.7 HH", t6: "—",      t12: "6.2 H", d2: "4.1 H", up: false },
  ];

  const docGaps = [
    { code: "R65.21", gap: "Vasopressor dependency confirms Septic Shock — 'septic shock' not explicitly named in today's A&P #1. CDI Q1 answered on Day 0 but needs re-attestation in Day 2 note.", action: "Add 'Septic Shock (R65.21), vasopressor-dependent' to A&P #1" },
    { code: "N17.9",  gap: "AKI trajectory update missing — 'early recovery' stated but no KDIGO stage update. Cr 2.5 still qualifies as Stage II (2× baseline).", action: "Document 'AKI Stage II — improving, Cr 2.5 from baseline 1.4 (KDIGO Stage II)' in A&P #2" },
    { code: "N39.0",  gap: "Antibiotic de-escalation rationale not linked to sensitivity results — payer will flag unexplained de-escalation.", action: "Add: 'Meropenem started per ESBL sensitivity — targeted therapy for E. coli UTI source (N39.0)'" },
    { code: "SEP-1",  gap: "6-hour reassessment documentation still pending — CMS measure requires nursing note with volume status post-IVF.", action: "Nursing: document 'Fluid resuscitation reassessment — UO 68 mL/hr, MAP 79 mmHg' in flowsheet" },
  ];

  return (
    <div>
      {/* Note + FHIR fetch log */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>

        {/* Left: physician note */}
        <CernerSection title="Physician Progress Note — 04/16/2026 09:15 · Dr. Patel">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <AIPulse label="DOCSTRIBE MONITORING" color="green" />
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Note auto-analyzed on save</span>
            <button onClick={reset} style={{ marginLeft: "auto", padding: "1px 8px", background: "#e0e8f5", border: "1px solid #aab8c8", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", color: "#003366" }}>
              ↺ Re-run demo
            </button>
          </div>
          <pre style={{
            fontFamily: "'Courier New', monospace", fontSize: 10, lineHeight: 1.65,
            color: "#333", whiteSpace: "pre-wrap", margin: 0,
            border: "1px solid #dde4ec", padding: 8, background: "#fdfdfd",
            maxHeight: 340, overflow: "auto",
          }}>{NOTE_TEXT}</pre>
          {phase >= 1 && (
            <div style={{ marginTop: 5, background: "#faf7ff", border: "1px solid #7c3aed", padding: "4px 8px", fontSize: 9.5, fontFamily: "Tahoma", color: "#5b21b6", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: "#7c3aed", animation: "pulse 1s infinite", display: "inline-block" }} />
              Note saved 09:15 — Docstribe FHIR R4 context fetch triggered · Pulling patient history...
            </div>
          )}
        </CernerSection>

        {/* Right: FHIR fetch log */}
        <DocstribeOverlay
          title={phase < 2 ? `FHIR R4 — Fetching Patient Context... ${fhirFetched}/8` : "FHIR R4 — Context Loaded · 8 Resource Types · Ready"}
          priority={phase < 2 && phase >= 1 ? "HIGH" : undefined}
          module="FHIR Context Engine"
        >
          {phase === 0 && (
            <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#999", padding: "10px 0", textAlign: "center" }}>
              Waiting for note save event...
            </div>
          )}
          {phase >= 1 && fhirFetches.slice(0, fhirFetched).map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, padding: "3px 6px", marginBottom: 2, background: f.bg, border: "1px solid #dde4ec", animation: "fadeIn 0.3s ease" }}>
              <span style={{ color: "#059669", fontSize: 10, flexShrink: 0, marginTop: 1 }}>✓</span>
              <span style={{ background: "#fff", border: "1px solid #c8d4e0", padding: "0 4px", fontSize: 7.5, fontWeight: 700, color: "#003366", whiteSpace: "nowrap", flexShrink: 0, alignSelf: "flex-start", marginTop: 1 }}>{f.resource}</span>
              <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#444", lineHeight: 1.4 }}>{f.detail}</span>
            </div>
          ))}
          {phase === 1 && fhirFetched < 8 && (
            <div style={{ padding: "4px 6px", fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed" }}>
              <span style={{ animation: "pulse 0.8s infinite", display: "inline-block" }}>●</span>
              {" "}Fetching {fhirFetches[fhirFetched]?.resource}...
            </div>
          )}
          {phase >= 2 && (
            <div style={{ marginTop: 4, background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "4px 8px", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#065f46" }}>
              ✓ All 8 resource types loaded · Generating AI summary below...
            </div>
          )}
        </DocstribeOverlay>
      </div>

      {/* AI Summary Chart */}
      {phase >= 2 && (
        <DocstribeOverlay title="FHIR-Powered Patient Summary — Auto-Generated from Note + Historical Context" module="FHIR Summary Engine">

          {/* 1. Active Problems */}
          {summaryVisible >= 1 && (
            <div style={{ marginBottom: 8, animation: "fadeIn 0.4s ease" }}>
              <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", border: "1px solid #aab8c8", borderLeft: "4px solid #003366", padding: "2px 8px", marginBottom: 4, fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#003366" }}>
                ACTIVE PROBLEMS — from FHIR Condition Resource
              </div>
              <CernerTable
                headers={["ICD-10", "Diagnosis", "CC/MCC", "Day 2 Status", "DRG Role"]}
                rows={[
                  ["R65.21", "Septic Shock",             "MCC ✓", "Active · MAP improving ↑",   "Principal → DRG 870"],
                  ["N17.9",  "AKI Stage II",             "CC ✓",  "Active · Cr 2.5 ↓ recovering","Secondary CC"],
                  ["G93.41", "Metabolic Encephalopathy", "MCC ✓", "Resolving · GCS 14 ↑",        "Secondary MCC"],
                  ["E87.2",  "Metabolic Acidosis",       "CC ✓",  "Resolved · pH 7.38",          "Secondary CC"],
                  ["N39.0 + B96.20", "UTI — E. coli ESBL+","—",  "Source confirmed · Meropenem", "Documentation"],
                  ["N18.3",  "CKD Stage 3",              "CC ✓",  "Baseline chronic · Monitoring","Comorbidity CC"],
                  ["E11.65", "T2DM w/ hyperglycemia",    "CC ✓",  "Managed · Glucose 156 ↓",     "Comorbidity CC"],
                  ["I25.10", "CAD native vessel",        "CC ✓",  "Stable · s/p CABG 2019",       "Comorbidity CC"],
                ]}
              />
            </div>
          )}

          {/* 2. Medication Reconciliation */}
          {summaryVisible >= 2 && (
            <div style={{ marginBottom: 8, animation: "fadeIn 0.4s ease" }}>
              <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", border: "1px solid #aab8c8", borderLeft: "4px solid #003366", padding: "2px 8px", marginBottom: 4, fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#003366" }}>
                MEDICATION RECONCILIATION — FHIR MedicationRequest + AllergyIntolerance
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <div>
                  <div style={{ background: "#e8eef5", padding: "2px 6px", fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", marginBottom: 3 }}>CURRENT INPATIENT ORDERS</div>
                  {[
                    { med: "Meropenem 500mg IV q8h",           note: "De-escalated from Pip/Tazo (ESBL sensitivity)", sym: "✓", c: "#059669" },
                    { med: "Norepinephrine 0.04 mcg/kg/min",   note: "Weaning — MAP 79 mmHg (was 63 on admit)",       sym: "↓", c: "#d97706" },
                    { med: "Insulin regular SSI q6h",          note: "Glucose 242 → 156 mg/dL — responding",         sym: "✓", c: "#059669" },
                    { med: "Amlodipine 5mg daily",             note: "Home med — continued throughout",              sym: "✓", c: "#059669" },
                    { med: "Omeprazole 40mg IV BID",           note: "Stress ulcer prophylaxis — new inpatient order",sym: "✓", c: "#059669" },
                    { med: "NS @ 75 mL/hr IV",                 note: "Maintenance — reduced from 125 mL/hr",         sym: "↓", c: "#d97706" },
                  ].map((m, i) => (
                    <div key={i} style={{ display: "flex", gap: 5, padding: "3px 6px", borderBottom: "1px solid #f0f0f0", fontFamily: "Tahoma", fontSize: 9.5, alignItems: "flex-start" }}>
                      <span style={{ color: m.c, fontWeight: 700, flexShrink: 0, fontSize: 10, marginTop: 1 }}>{m.sym}</span>
                      <div>
                        <div style={{ fontWeight: 600, color: "#222" }}>{m.med}</div>
                        <div style={{ fontSize: 8.5, color: "#888" }}>{m.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ background: "#e8eef5", padding: "2px 6px", fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", marginBottom: 3 }}>HOME MEDS — RECONCILIATION STATUS</div>
                  {[
                    { med: "Metformin 1000mg BID",       status: "HELD",      reason: "AKI — nephrotoxic risk; resume when Cr returns to baseline", c: "#cc0000" },
                    { med: "Lisinopril 10mg daily",      status: "HELD",      reason: "Septic shock + hypotension; restart when vasopressor-free ×48h", c: "#cc0000" },
                    { med: "Amlodipine 5mg daily",       status: "CONTINUED", reason: "No contraindication; BP management ongoing", c: "#059669" },
                    { med: "Atorvastatin 40mg nightly",  status: "CONTINUED", reason: "No hepatic concern; continue cardioprotective dose", c: "#059669" },
                    { med: "Aspirin 81mg daily",         status: "HELD",      reason: "Thrombocytopenia risk in sepsis; reassess at discharge", c: "#d97706" },
                    { med: "Insulin glargine 10U QHS",   status: "MODIFIED",  reason: "Replaced by SSI q6h protocol during acute illness", c: "#d97706" },
                  ].map((m, i) => (
                    <div key={i} style={{ display: "flex", gap: 5, padding: "3px 6px", borderBottom: "1px solid #f0f0f0", fontFamily: "Tahoma", fontSize: 9.5, alignItems: "flex-start" }}>
                      <span style={{ background: m.c, color: "#fff", fontSize: 7, fontWeight: 700, padding: "1px 3px", flexShrink: 0, marginTop: 2 }}>{m.status}</span>
                      <div>
                        <div style={{ fontWeight: 600, color: "#222" }}>{m.med}</div>
                        <div style={{ fontSize: 8.5, color: "#888", lineHeight: 1.4 }}>{m.reason}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{ background: "#fff0f0", border: "1px solid #cc0000", padding: "4px 7px", marginTop: 5, fontFamily: "Tahoma", fontSize: 9, color: "#991b1b", lineHeight: 1.5 }}>
                    ⚠ <strong>ALLERGY FLAG:</strong> Penicillin → Rash on file. Pip/Tazo (β-lactam) was prescribed on admission — cross-reactivity risk raised. De-escalation to Meropenem (carbapenem, no cross-reactivity) resolves this flag.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Lab Trend */}
          {summaryVisible >= 3 && (
            <div style={{ marginBottom: 8, animation: "fadeIn 0.4s ease" }}>
              <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", border: "1px solid #aab8c8", borderLeft: "4px solid #003366", padding: "2px 8px", marginBottom: 4, fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#003366" }}>
                LAB TREND — FHIR Observation · Historical (Aug/Nov '25) + Current Encounter
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 9.5, border: "1px solid #aab8c8" }}>
                <thead>
                  <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
                    {["Test", "Aug '25", "Nov '25", "Admit 04/15", "+6h", "+12h", "Day 2 09:15", "↕"].map(h => (
                      <th key={h} style={{ padding: "2px 5px", textAlign: h === "Test" ? "left" : "center", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700, borderRight: "1px solid #c8d4e0" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {labRows.map((r, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb" }}>
                      <td style={{ padding: "3px 6px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", fontWeight: 600, color: "#333", fontSize: 9.5 }}>{r.name}</td>
                      {[r.h1, r.h2].map((v, j) => (
                        <td key={j} style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", color: "#aaa", fontFamily: "Courier New", fontSize: 9 }}>{v}</td>
                      ))}
                      <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", fontFamily: "Courier New", fontSize: 9, color: "#cc0000", fontWeight: 700 }}>{r.adm}</td>
                      <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", fontFamily: "Courier New", fontSize: 9, color: "#cc6600" }}>{r.t6}</td>
                      <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", fontFamily: "Courier New", fontSize: 9, color: "#cc6600" }}>{r.t12}</td>
                      <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", fontFamily: "Courier New", fontSize: 9.5, fontWeight: 700, color: "#059669", background: "#f0fdf4" }}>{r.d2}</td>
                      <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", textAlign: "center", fontSize: 13, fontWeight: 700, color: "#059669" }}>↓</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#666", marginTop: 3, fontStyle: "italic" }}>
                Aug '25 / Nov '25 values pulled from prior encounter Observations via FHIR history search. Baseline Cr 1.4 confirmed from nephrology outpatient visit 08/03/2025.
              </div>
            </div>
          )}

          {/* 4. Prior Encounter History */}
          {summaryVisible >= 4 && (
            <div style={{ marginBottom: 8, animation: "fadeIn 0.4s ease" }}>
              <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", border: "1px solid #aab8c8", borderLeft: "4px solid #003366", padding: "2px 8px", marginBottom: 4, fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#003366" }}>
                PRIOR ENCOUNTER HISTORY — FHIR Encounter Resource (4 encounters)
              </div>
              <CernerTable
                headers={["Date", "Type", "Principal DX", "LOS", "Relevant to This Admission"]}
                rows={[
                  ["11/14/2025", "ED → Discharge",  "Urinary retention (N13.9)", "0 days",  "⚠ Same UTI source pattern — ESBL not identified at that visit; suggests recurrent urologic pathology"],
                  ["08/03/2025", "Outpatient Nephro","CKD Stage 3 follow-up (N18.3)", "—",  "✓ Cr 1.4 confirmed as true baseline · Lisinopril titrated at this visit"],
                  ["12/22/2024", "Inpatient 2d",     "Hypertensive urgency (I16.0)", "2d",  "Cr was 1.4 at that admission — no AKI; confirms current AKI is acute on CKD"],
                  ["03/15/2019", "Cardiac Surgery 7d","CABG ×3 vessel (I25.10)", "7 days", "Aspirin + statin baseline established; no prior sepsis history"],
                ]}
              />
            </div>
          )}

          {/* 5. AI Narrative + Documentation Gaps */}
          {summaryVisible >= 5 && (
            <div style={{ animation: "fadeIn 0.4s ease" }}>
              <div style={{ background: "linear-gradient(180deg,#4c1d95,#3b0764)", border: "1px solid #7c3aed", padding: "2px 8px", marginBottom: 4, fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
                AI CLINICAL NARRATIVE — Synthesized from Note + FHIR History
                <span style={{ width: 6, height: 6, borderRadius: 3, background: "#a5f3fc", animation: "pulse 1.5s infinite", marginLeft: 4 }} />
              </div>
              <div style={{ background: "#faf7ff", border: "1px solid #c4b5fd", padding: "10px 12px", marginBottom: 8, fontFamily: "Tahoma", fontSize: 10.5, color: "#1a1a1a", lineHeight: 1.85 }}>
                68-year-old male, <strong>Day 2 of septic shock (R65.21)</strong> secondary to ESBL-producing <em>E. coli</em> UTI (N39.0 + B96.20).
                History significant for CKD Stage 3 with <strong>true baseline Cr 1.4 mg/dL</strong> (confirmed: nephrology visit 08/2025), T2DM (A1c 8.2), HTN, and prior CABG 2019.
                Prior ED visit November 2025 for urinary retention at this hospital — same source organism pattern — suggests <strong>recurrent urologic pathology contributing to current ESBL bacteriuria</strong>.
                <br /><br />
                <strong>Hemodynamic response: Favorable.</strong> MAP 63 → 79 mmHg; vasopressor weaned from 0.08 → 0.04 mcg/kg/min.
                <strong> Renal response: Early recovery.</strong> Cr 2.8 → 2.5 mg/dL, UO 15 → 68 mL/hr — AKI Stage II persisting but trending toward baseline (target: Cr ≤1.6).
                <strong> Neurologic response: Encephalopathy resolving.</strong> GCS 13 → 14, orientation ×1 → ×2.
                <strong> Infectious response: Controlled.</strong> Lactate 4.2 → 2.4 mmol/L; antibiotics de-escalated to Meropenem per ESBL sensitivity; blood cultures negative at 24h.
                <br /><br />
                Allergy cross-reactivity (Penicillin → Pip/Tazo) was flagged on admission and is resolved by de-escalation to Meropenem.
                Metformin and Lisinopril appropriately held — Metformin for AKI risk, Lisinopril for hemodynamic instability.
                Both should be restarted at discharge once Cr approaches baseline and vasopressors are discontinued.
              </div>

              <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderLeft: "4px solid #34d399", padding: "8px 10px" }}>
                <div style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#065f46", marginBottom: 7 }}>
                  Suggested additions for today's note
                </div>
                {docGaps.map((g, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "72px 1fr 1fr", gap: 6, marginBottom: 5, padding: "5px 7px", background: "#fff", border: "1px solid #d1fae5" }}>
                    <div style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#003366", display: "flex", alignItems: "flex-start", paddingTop: 2 }}>{g.code}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#374151", lineHeight: 1.5 }}>{g.gap}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#065f46", lineHeight: 1.5, borderLeft: "2px solid #059669", paddingLeft: 6 }}>
                      <strong>Suggested:</strong> {g.action}
                    </div>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <CernerBtn primary>Add all to note</CernerBtn>
                  <CernerBtn>Review individually</CernerBtn>
                  <CernerBtn>Export summary</CernerBtn>
                </div>
              </div>
            </div>
          )}

        </DocstribeOverlay>
      )}
    </div>
  );
}

// ─── STEP 1: FHIR Data Feed ──────────────────────────────────────────────────
function FHIRFeedContent({ onComplete }) {
  const [tick, setTick] = useState(0);
  const steps = [
    "Reading your note and identifying diagnoses…",
    "Cross-referencing chart: labs, vitals, medications…",
    "Extracting ICD-10 codes from documentation…",
    "Identifying gaps — note vs. clinical evidence",
  ];
  useEffect(() => {
    if (tick < steps.length) {
      const t = setTimeout(() => setTick(v => v + 1), 650);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => onComplete && onComplete(), 700);
      return () => clearTimeout(t);
    }
  }, [tick]);

  const done = tick >= steps.length;

  // Codes extracted from note — shown when analysis completes
  const extractedCodes = [
    { code: "E11.65", label: "T2DM w/ hyperglycemia", status: "complete" },
    { code: "N18.3",  label: "CKD Stage 3",            status: "complete" },
    { code: "I25.10", label: "CAD",                    status: "complete" },
    { code: "N17.9",  label: "AKI — staging unclear",  status: "incomplete" },
  ];
  const codeGaps = [
    { code: "R65.21", label: "Septic Shock — note says 'fever + low BP'",    impact: "MCC" },
    { code: "N17.9",  label: "AKI Stage II — needs staging in A&P",          impact: "CC" },
    { code: "G93.41", label: "Metabolic Encephalopathy — note says 'confusion'", impact: "MCC" },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 280 }}>
      <div style={{ width: 460 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>{done ? "✅" : "🤖"}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 13, fontWeight: 700, color: "#1a1a1a", marginBottom: 14 }}>
            {done ? "Note analysis complete" : "Analyzing your note…"}
          </div>
          <div style={{ height: 6, background: "#e5e7eb", borderRadius: 3, overflow: "hidden", marginBottom: 16 }}>
            <div style={{
              height: "100%", background: done ? "#059669" : "#7c3aed",
              width: `${Math.min(100, (tick / steps.length) * 100)}%`,
              transition: "width 0.5s ease",
            }} />
          </div>
          <div style={{ textAlign: "left" }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0", opacity: i < tick ? 1 : 0.25, transition: "opacity 0.4s" }}>
                <span style={{ fontSize: 12, flexShrink: 0, color: i < tick ? "#059669" : "#9ca3af" }}>{i < tick ? "✓" : "○"}</span>
                <span style={{ fontFamily: "Tahoma", fontSize: 11, color: i < tick ? "#1a1a1a" : "#9ca3af", fontWeight: i < tick ? 600 : 400 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Results — shown when done */}
        {done && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 4 }}>
            {/* Extracted codes */}
            <div style={{ border: "1px solid #6ee7b7", background: "#f0fdf4", padding: "10px 12px" }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#065f46", textTransform: "uppercase", marginBottom: 8, letterSpacing: 0.4 }}>
                ✓ Extracted from note
              </div>
              {extractedCodes.map(c => (
                <div key={c.code} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                  <span style={{ fontFamily: "Courier New", fontSize: 8.5, fontWeight: 700, color: c.status === "complete" ? "#059669" : "#d97706", flexShrink: 0 }}>{c.code}</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9, color: c.status === "complete" ? "#065f46" : "#92400e", lineHeight: 1.3 }}>{c.label}</span>
                </div>
              ))}
            </div>
            {/* Gaps */}
            <div style={{ border: "1px solid #fcd34d", background: "#fffbeb", padding: "10px 12px" }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#92400e", marginBottom: 8 }}>
                Not yet in note — consider adding
              </div>
              {codeGaps.map(c => (
                <div key={c.code} style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 5 }}>
                  <span style={{ fontFamily: "Courier New", fontSize: 8.5, fontWeight: 700, color: "#cc0000", flexShrink: 0 }}>{c.code}</span>
                  <div>
                    <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7f1d1d", lineHeight: 1.3 }}>{c.label}</span>
                    <span style={{ display: "inline-block", marginLeft: 4, fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: "#cc0000", background: "#fef2f2", border: "1px solid #fca5a5", padding: "0 3px" }}>{c.impact}</span>
                  </div>
                </div>
              ))}
            </div>
            {/* Payer badge — full width */}
            <div style={{ gridColumn: "1 / -1", padding: "7px 10px", background: "#eff6ff", border: "1px solid #93c5fd", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#1e40af", fontWeight: 700 }}>
                Payer: Medicare FFS → Two-Midnight Rule applied automatically
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── STEP 2: ICD Trigger + CDI Queries ──────────────────────────────────────
function ICDTriggerContent() {
  return (
    <div>
      <DocstribeOverlay title="ICD-10 Trigger Engine — FHIR Signal → Code Mapping (CMS MS-DRG V43.1)" priority="HIGH">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <AIPulse label="GROUPER ACTIVE" color="purple" />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>CMS ICD-10-CM FY2026 · MS-DRG V43.1 · MDC 18 (Infectious Diseases)</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8", marginBottom: 8 }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
              {["FHIR Signal", "ICD-10-CM Code", "Description", "Type", "Conf%", "POA", "Query"].map(h => (
                <th key={h} style={{ padding: "2px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["Lactate 4.2 + Vasopressor", "R65.21", "Septic Shock", "MCC", "94%", "Y", "Q1 ▼"],
              ["Cr 2.8 vs baseline 1.4 (+100%)", "N17.9", "Acute Kidney Injury", "CC", "91%", "Y", "Q2 ▼"],
              ["GCS 13, oriented ×1", "G93.41", "Metabolic Encephalopathy", "MCC", "86%", "Y", "Q3 ▼"],
              ["CT: bibasilar infiltrates + fever", "J18.9", "Pneumonia, unspecified", "CC", "79%", "Y", "Q4 ▼"],
              ["pH 7.28, HCO3 16 (anion gap)", "E87.2", "Metabolic Acidosis", "CC", "92%", "Y", "Auto"],
              ["Glucose 242, A1c 8.2, insulin SSI", "E11.65", "T2DM w/ hyperglycemia", "CC", "98%", "Y", "✓ In H&P"],
              ["CKD Stage 3 — baseline Cr 1.4", "N18.3", "CKD Stage 3", "CC", "99%", "Y", "✓ In H&P"],
              ["s/p CABG 2019, CAD documented", "I25.10", "CAD, native vessel", "CC", "99%", "Y", "✓ In H&P"],
              ["Urine Cx: E. coli ESBL+ >100K CFU", "N39.0 + B96.20", "UTI + E.coli organism", "—", "99%", "Y", "Pending Cx"],
            ].map((row, i) => {
              const [signal, code, desc, type, conf, poa, query] = row;
              const typeColor = type === "MCC" ? "#cc0000" : type === "CC" ? "#cc6600" : "#059669";
              return (
                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb" }}>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9.5, color: "#333" }}>{signal}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontWeight: 700, color: "#003366" }}>{code}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9.5 }}>{desc}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: typeColor }}>{type}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9 }}>{conf}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", color: "#059669", fontWeight: 700 }}>{poa}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", color: query.startsWith("Q") ? "#cc0000" : query.startsWith("✓") ? "#059669" : "#d97706", fontWeight: 600, fontSize: 9 }}>{query}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 5 }}>PHYSICIAN QUERIES — SENT TO DR. PATEL</div>
            <QueryBlock num="1" text={<>FHIR: Lactate <B>4.2 mmol/L</B> + Norepinephrine gtt 0.08 mcg/kg/min. Does clinical picture support <B>Septic Shock (R65.21)</B>? Note: currently documented as "Sepsis" only. <span style={{ color: "#059669" }}>DRG 871→870 if accepted (+$18,400)</span>.</>} />
            <QueryBlock num="2" text={<>FHIR: Creatinine <B>2.8</B> vs baseline <B>1.4 mg/dL</B> (100% rise). Consistent with <B>AKI (N17.9)</B> as organ dysfunction secondary to sepsis? Pip/Tazo is already renal-dose adjusted.</>} />
            <QueryBlock num="3" text={<>FHIR: GCS <B>13</B> (E3V4M6), oriented ×1. Is this consistent with <B>Sepsis-Associated Encephalopathy (G93.41)</B>? Supports MCC-level severity. <span style={{ color: "#059669" }}>Additional MCC (+$8,900 potential)</span>.</>} />
            <QueryBlock num="4" text={<>FHIR: CT bibasilar infiltrates + fever 103.2°F + WBC 18.4. Does the clinical picture support <B>Community-Acquired Pneumonia (J18.9)</B> as a contributing sepsis source?</>} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 5 }}>TWO-MIDNIGHT EVALUATION</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8", marginBottom: 8 }}>
              <thead>
                <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
                  {["CMS §412.3 Criterion", "Evidence", "Status"].map(h => (
                    <th key={h} style={{ padding: "2px 5px", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700, textAlign: "left" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Expected LOS ≥2 midnights", "Sepsis + AKI + vasopressors → 4–6d", "✅ MET"],
                  ["Midnight #1", "Admit 04/15 16:47 → 04/16 00:00", "✅ MET"],
                  ["Midnight #2", "IV vasopressors + monitoring req.", "✅ PROJECTED"],
                  ["Medical Necessity", "ICU-level care — IV vasoactives", "✅ MET"],
                  ["InterQual Level", "Level 4 — Critical Severity", "✅ MET"],
                  ["Physician Attestation", "Auto-drafted — signature pending", "⚠ PENDING"],
                ].map((r, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb" }}>
                    <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9.5 }}>{r[0]}</td>
                    <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#444" }}>{r[1]}</td>
                    <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: r[2].startsWith("✅") ? "#059669" : "#d97706", fontSize: 9 }}>{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ background: "#faf7ff", border: "1px solid #7c3aed", padding: 7 }}>
              <div style={{ fontSize: 9.5, fontWeight: 700, color: "#5b21b6", marginBottom: 4 }}>AUTO-GENERATED ATTESTATION LANGUAGE:</div>
              <div style={{ fontSize: 10, color: "#333", fontStyle: "italic", lineHeight: 1.6 }}>
                "Patient expected to require inpatient hospital care spanning ≥2 midnights based on septic shock with multi-organ dysfunction (AKI, encephalopathy), active IV vasopressor requirement, hemodynamic monitoring, and IV antimicrobial therapy. Expected LOS: 4–6 days."
              </div>
            </div>
          </div>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// ─── InterQual Criteria Panel — always visible inline in each CDI query card ──
function InterQualPanel({ data }) {
  if (!data) return null;
  return (
    <div style={{ margin: "0 0 0 0", background: "#f0f6ff", borderTop: "2px solid #1a56a0", borderBottom: "1px solid #bcd0e8" }}>
      <div style={{ padding: "4px 10px", background: "linear-gradient(180deg,#1a3f6b,#0d2240)", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: "#a8d4ff", textTransform: "uppercase", letterSpacing: 0.5 }}>InterQual®</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#fff" }}>{data.level}</span>
        <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8, color: "#7fb3e0" }}>{data.source}</span>
      </div>
      <div style={{ padding: "6px 10px" }}>
        {data.criteria.map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start", marginBottom: i < data.criteria.length - 1 ? 4 : 0 }}>
            <span style={{ flexShrink: 0, fontSize: 11, color: c.met ? "#059669" : "#cc0000", marginTop: 1 }}>{c.met ? "✓" : "✗"}</span>
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: c.met ? "#1a3a1a" : "#7a1a1a", lineHeight: 1.45 }}>{c.text}</span>
          </div>
        ))}
        <div style={{ marginTop: 6, paddingTop: 5, borderTop: "1px dashed #bcd0e8", fontFamily: "Tahoma", fontSize: 8.5, color: "#1a3f6b", fontWeight: 700 }}>
          📋 {data.determination}
        </div>
      </div>
    </div>
  );
}

// ─── Query Grounding Panel — FHIR signal + guideline + MCG + Two-Midnight + denial data (behind ℹ) ──
function QueryGroundingPanel({ data }) {
  if (!data) return null;
  return (
    <div style={{ padding: "8px 10px", background: "#f8f5ff", borderTop: "1px solid #e9d5ff" }}>

      {[
        { label: "FHIR SIGNAL", bg: "#e8eef5", color: "#003366",
          content: <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#333" }}>{data.fhir}</span> },
        { label: "GUIDELINE", bg: "#e8f5e8", color: "#1a5c36",
          content: <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#333" }}>
            <strong style={{ color: "#1a5c36" }}>{data.guideline.src}</strong> — {data.guideline.text}
          </span> },
        ...data.criteria.map(c => ({
          label: c.label, bg: "#fff8e0", color: "#7a5200",
          content: <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#333" }}>{c.detail}</span>
        })),
      ].map((row, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 6, marginBottom: 5, alignItems: "flex-start" }}>
          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: row.color, background: row.bg, padding: "2px 4px", textAlign: "center", lineHeight: 1.4 }}>{row.label}</span>
          {row.content}
        </div>
      ))}

      <div style={{ background: "#fff0f0", border: "1px solid #fca5a5", borderLeft: "3px solid #cc0000", padding: "7px 8px", marginBottom: 6 }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 8, fontWeight: 700, color: "#991b1b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>
          Payer Denial Intelligence · {data.mdc} · {data.drgCluster} · last 4 quarters
        </div>
        {data.denials.map((d, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "120px 100px 46px 1fr", gap: 5, alignItems: "center", marginBottom: 4 }}>
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#333" }}>{d.payer}</span>
            <div style={{ height: 9, background: "#fde8e8", border: "1px solid #fca5a5", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: d.barW, background: "#cc0000" }} />
            </div>
            <span style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#cc0000", textAlign: "right" }}>{d.rate}</span>
            <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#666", lineHeight: 1.3 }}>{d.reason}</span>
          </div>
        ))}
      </div>

      <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "4px 8px", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#065f46" }}>
        → If confirmed: {data.outcome}
      </div>
    </div>
  );
}

// ─── CDI Query Answer Card — Select / Write / Dictate ───────────────────────
function CDIQueryAnswerCard({ num, code, desc, type, question, options, dictText, onAnswer, answered, groundingData }) {
  const [mode, setMode] = useState(null); // null | 'options' | 'write' | 'dictate'
  const [selected, setSelected] = useState(null);
  const [customText, setCustomText] = useState('');
  const [dictating, setDictating] = useState(false);
  const [dictDone, setDictDone] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const typeColor = type === 'MCC' ? '#cc0000' : type === 'CC' ? '#cc6600' : '#003366';

  // Pass a plain string — deriveDRG matches on ICD-10 codes within the text
  const doAccept = (val) => {
    const text = (val && typeof val === 'object') ? (val.text || val.desc || '') : String(val || '');
    onAnswer(text);
  };

  const startDictate = () => {
    setDictating(true);
    setTimeout(() => {
      setDictating(false);
      setDictDone(true);
      setCustomText(dictText || options[0]);
    }, 2200);
  };

  if (answered) return (
    <div style={{ border: '1px solid #6ee7b7', background: '#ecfdf5', padding: '7px 10px', marginBottom: 6, fontFamily: 'Tahoma' }}>
      <div style={{ display: 'flex', gap: 5, alignItems: 'center', marginBottom: 3 }}>
        <span style={{ background: '#7c3aed', color: '#fff', fontSize: 8, fontWeight: 700, padding: '0 4px', borderRadius: 2 }}>Q{num}</span>
        <span style={{ fontFamily: 'Courier New', fontSize: 9.5, fontWeight: 700, color: '#003366' }}>{code}</span>
        <span style={{ fontSize: 9.5, color: '#333' }}>{desc}</span>
        <span style={{ background: typeColor, color: '#fff', fontSize: 7, fontWeight: 700, padding: '0 3px', marginLeft: 'auto' }}>{type}</span>
      </div>
      <div style={{ fontSize: 9.5, color: '#065f46', fontStyle: 'italic', lineHeight: 1.5 }}>
        ✓ "{answered.text}"
      </div>
      <div style={{ fontSize: 8.5, color: '#059669', marginTop: 2, fontWeight: 600 }}>Added to note ✓</div>
    </div>
  );

  return (
    <div style={{ border: '1px solid #c4b5fd', marginBottom: 6, fontFamily: 'Tahoma', background: '#faf7ff' }}>
      {/* Header */}
      <div style={{ padding: '5px 10px', borderBottom: '1px solid #e9d5ff', display: 'flex', gap: 6, alignItems: 'center', background: '#f3f0ff' }}>
        <span style={{ background: '#7c3aed', color: '#fff', fontSize: 8, fontWeight: 700, padding: '0 4px', borderRadius: 2 }}>Q{num}</span>
        <span style={{ fontFamily: 'Courier New', fontSize: 9.5, fontWeight: 700, color: '#003366' }}>{code}</span>
        <span style={{ fontSize: 9.5, color: '#333', flex: 1 }}>{desc}</span>
        <span style={{ background: typeColor, color: '#fff', fontSize: 7, fontWeight: 700, padding: '0 3px' }}>{type}</span>
        {groundingData && (
          <span
            onClick={() => setShowInfo(s => !s)}
            title="Query Intelligence"
            style={{ cursor: 'pointer', fontSize: 13, lineHeight: 1, color: showInfo ? '#7c3aed' : '#aaa', marginLeft: 4, userSelect: 'none' }}
          >ℹ</span>
        )}
      </div>
      {/* Question text */}
      <div style={{ padding: '6px 10px', fontSize: 10.5, color: '#1a1a1a', lineHeight: 1.55, borderBottom: '1px solid #e9d5ff' }}>
        {question}
      </div>
      {/* FHIR signal + guideline + MCG + Two-Midnight + payer denial (toggled by ℹ icon) */}
      {showInfo && <QueryGroundingPanel data={groundingData} />}
      {/* Mode picker */}
      {!mode && (
        <div style={{ padding: '6px 10px' }}>
          <div style={{ fontSize: 9, color: '#555', marginBottom: 5 }}>Add to your note — edit as needed before saving:</div>
          <textarea
            value={customText || options[0]}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Edit or type your clinical note addition..."
            style={{ width: '100%', height: 64, fontFamily: 'Tahoma', fontSize: 10, padding: '5px 6px', border: '1px solid #aab8c8', resize: 'vertical', boxSizing: 'border-box', color: '#222', background: '#fff' }}
          />
          <div style={{ display: 'flex', gap: 5, marginTop: 5, flexWrap: 'wrap' }}>
            <CernerBtn primary onClick={() => doAccept(customText || options[0])}>Add to note</CernerBtn>
            <CernerBtn onClick={() => setMode('options')}>📋 See options</CernerBtn>
            <CernerBtn onClick={() => { setMode('dictate'); startDictate(); }}>🎤 Dictate</CernerBtn>
            <CernerBtn onClick={() => doAccept({ code, desc, text: 'Deferred — will address at next rounding visit.' })}>Not applicable</CernerBtn>
          </div>
        </div>
      )}
      {/* Options mode */}
      {mode === 'options' && (
        <div style={{ padding: '6px 10px' }}>
          <div style={{ fontSize: 9, color: '#555', marginBottom: 5 }}>Choose a starting point — you can edit before adding:</div>
          {options.map((opt, i) => (
            <div key={i} onClick={() => setSelected(opt)} style={{
              padding: '5px 8px', marginBottom: 4, cursor: 'pointer',
              border: `1px solid ${selected === opt ? '#7c3aed' : '#dde4ec'}`,
              background: selected === opt ? '#ede9fe' : '#fff',
              display: 'flex', gap: 7, alignItems: 'flex-start', fontSize: 10, lineHeight: 1.45,
            }}>
              <div style={{ width: 13, height: 13, borderRadius: '50%', border: `2px solid ${selected === opt ? '#7c3aed' : '#aab8c8'}`, flexShrink: 0, marginTop: 1, background: selected === opt ? '#7c3aed' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {selected === opt && <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff' }} />}
              </div>
              <span style={{ color: selected === opt ? '#3b0764' : '#333' }}>{opt}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
            <CernerBtn primary={!!selected} disabled={!selected} onClick={() => doAccept(selected)}>Add to note</CernerBtn>
            <CernerBtn onClick={() => { setMode(null); setSelected(null); }}>Back</CernerBtn>
          </div>
        </div>
      )}
      {/* Write mode — kept for dictate edit-back flow */}
      {mode === 'write' && (
        <div style={{ padding: '6px 10px' }}>
          <div style={{ fontSize: 9, color: '#555', marginBottom: 5 }}>Edit and add to note:</div>
          <textarea
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Type clinical note addition..."
            style={{ width: '100%', height: 64, fontFamily: 'Tahoma', fontSize: 10, padding: '5px 6px', border: '1px solid #aab8c8', resize: 'vertical', boxSizing: 'border-box', color: '#222', background: '#fff' }}
          />
          <div style={{ display: 'flex', gap: 5, marginTop: 5 }}>
            <CernerBtn primary={customText.trim().length > 8} disabled={customText.trim().length < 8} onClick={() => doAccept(customText.trim())}>Add to note</CernerBtn>
            <CernerBtn onClick={() => { setMode(null); setCustomText(''); }}>Back</CernerBtn>
          </div>
        </div>
      )}
      {/* Dictate mode */}
      {mode === 'dictate' && (
        <div style={{ padding: '8px 10px' }}>
          {dictating && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#cc0000', animation: 'pulse 0.6s infinite', display: 'inline-block' }} />
              <span style={{ fontSize: 10, color: '#cc0000', fontWeight: 600 }}>Recording... speak now</span>
              <span style={{ fontSize: 9, color: '#888' }}>Cerner PowerChart Voice</span>
            </div>
          )}
          {dictDone && (
            <div>
              <div style={{ fontSize: 9, color: '#5b21b6', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase' }}>Transcribed — review before accepting:</div>
              <div style={{ background: '#fff', border: '1px solid #aab8c8', padding: '6px 8px', fontSize: 10, lineHeight: 1.5, marginBottom: 5, color: '#333', fontStyle: 'italic' }}>
                "{customText}"
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <CernerBtn primary onClick={() => doAccept(customText)}>Add to note</CernerBtn>
                <CernerBtn onClick={() => setMode('write')}>Edit Text</CernerBtn>
                <CernerBtn onClick={() => { setDictDone(false); setCustomText(''); startDictate(); }}>Re-record</CernerBtn>
                <CernerBtn onClick={() => { setMode(null); setDictDone(false); setCustomText(''); }}>Cancel</CernerBtn>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── DRG Derivation — clinical logic from CDI query answers ─────────────────
// Each answer option is keyed to a clinical outcome. String matching on ICD-10
// codes in the physician's chosen answer drives DRG tier in real-time.
const answerText = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.text || value.desc || JSON.stringify(value);
  return String(value);
};

const normalizeIcdCode = (code = "") => code.replace(/[^A-Z0-9]/gi, "").toUpperCase();
const sameIcdCode = (left, right) => normalizeIcdCode(left) === normalizeIcdCode(right);

const QUERY_CODE_MAP = {
  q1: ["R65.21", "R65.20"],
  q2: ["N17.9"],
  q3: ["G93.41"],
  q4: ["N39.0", "B96.20"],
  q5: ["E87.2"],
};

const QUERY_CONFIG = {
  q1: {
    label: "Septic Shock",
    context: "Fever + hypotension — unclear source. Vasopressor initiated. UTI possible source.",
    candidates: [
      { code: "R65.21", desc: "Septic Shock", type: "MCC" },
      { code: "R65.20", desc: "Severe Sepsis", type: "CC" },
    ],
  },
  q2: {
    label: "AKI Stage II",
    context: "Elevated creatinine — Cr 2.8 (baseline 1.4), likely prerenal.",
    candidates: [
      { code: "N17.9", desc: "Acute Kidney Injury", type: "CC" },
    ],
  },
  q3: {
    label: "Metabolic Encephalopathy",
    context: "Altered mental status — GCS 13, oriented ×1. CT head ordered.",
    candidates: [
      { code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC" },
    ],
  },
  q4: {
    label: "Infection Source + Organism",
    context: "Urine culture: E. coli ESBL+ >100,000 CFU/mL. UTI as sepsis source. Meropenem sensitive.",
    candidates: [
      { code: "N39.0", desc: "Urinary Tract Infection", type: "—" },
      { code: "B96.20", desc: "E. coli as Cause of Diseases Classified Elsewhere", type: "—" },
    ],
  },
  q5: {
    label: "Metabolic Acidosis",
    context: "Overnight VBG: pH 7.28, HCO₃ 16 mEq/L, anion gap 18. Anion-gap metabolic acidosis.",
    candidates: [
      { code: "E87.2", desc: "Metabolic Acidosis", type: "CC" },
    ],
  },
  q6: {
    label: "Vasopressor Wean",
    context: "Norepinephrine weaned from 0.08 → 0.04 mcg/kg/min. MAP 79 mmHg sustained ×2h.",
    candidates: [],
  },
};

const CODE_DETAILS = Object.fromEntries(
  Object.values(QUERY_CONFIG)
    .flatMap((config) => config.candidates)
    .map((candidate) => [candidate.code, candidate]),
);

const containsIcdCode = (text, code) => normalizeIcdCode(answerText(text)).includes(normalizeIcdCode(code));

const removeIcdMentions = (text, codes = []) => {
  let cleaned = answerText(text);
  codes.filter(Boolean).forEach((code) => {
    const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cleaned = cleaned
      .replace(new RegExp(`\\(\\s*${escaped}\\s*\\)`, "gi"), "")
      .replace(new RegExp(`\\b${escaped}\\b\\s*[—:-]?\\s*`, "gi"), "");
  });

  return cleaned
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .trim();
};

const stripAnswerPrefix = (text = "") => answerText(text).replace(/^(CLARIFICATION|DECLINED)\s+—\s*/i, "").trim();
const UNCERTAINTY_SIGNAL_RE = /\b(possible|possibly|suspected|suspect|consider|considering|might|may|uncertain|unclear|monitor(?:ing)?|reassess|rule\s*out|could be|pending|await(?:ing)?|not yet confirmed|yet to be confirmed)\b/i;
const DECLINE_SIGNAL_RE = /\b(not applicable|chronic only|not acute|disagree|does not meet)\b/i;

const extractDominantIntentText = (text, intent) => {
  const cleaned = answerText(text).trim();
  if (!cleaned) return cleaned;

  const sentences = cleaned
    .split(/(?<=[.?!])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const matcher = intent === 'declined' ? DECLINE_SIGNAL_RE : UNCERTAINTY_SIGNAL_RE;
  const matched = [...sentences].reverse().find((sentence) => matcher.test(sentence));
  return matched || cleaned;
};

const getClinicalSignalStatus = (value, expectedCodes = []) => {
  const text = answerText(value).trim();
  if (!text) return "pending";
  if (/^DECLINED\b/i.test(text) || /\bnot applicable\b/i.test(text)) return "declined";
  if (/^CLARIFICATION\b/i.test(text)) return "suspected";
  if (UNCERTAINTY_SIGNAL_RE.test(text)) {
    return "suspected";
  }
  if (expectedCodes.some((code) => containsIcdCode(text, code))) return "confirmed";
  return "confirmed";
};

const resolveIntentToken = (intent = "confirmed") => {
  const token = String(intent).toLowerCase();
  if (token === "pending" || token === "unanswered" || token === "unknown") return "pending";
  if (token === "declined" || token === "decline") return "declined";
  if (token === "suspected" || token === "clarify" || token === "clarified") return "suspected";
  return "confirmed";
};

const mapIntentToUiStatus = (intent) => {
  if (intent === "pending") return "pending";
  if (intent === "confirmed") return "approved";
  if (intent === "suspected") return "clarified";
  return "declined";
};

const inferCandidateCodes = (key, text, intent) => {
  if (intent === "declined" || intent === "pending") return [];

  const raw = answerText(text);
  switch (key) {
    case "q1":
      if (containsIcdCode(raw, "R65.20") || /severe sepsis/i.test(raw)) return ["R65.20"];
      return ["R65.21"];
    case "q2":
      return ["N17.9"];
    case "q3":
      return ["G93.41"];
    case "q4": {
      const codes = ["N39.0"];
      if (/e\.?\s*coli|esbl/i.test(raw) || containsIcdCode(raw, "B96.20")) codes.push("B96.20");
      return codes;
    }
    case "q5":
      return ["E87.2"];
    default:
      return [];
  }
};

const decorateAdjudicatedCodes = (key, codes = [], defaultIntent = "confirmed") =>
  (codes || []).map((codeLike) => {
    const codeValue = typeof codeLike === "string" ? codeLike : codeLike.code;
    const meta = CODE_DETAILS[codeValue] || {};
    return {
      code: codeValue,
      desc: codeLike.desc || meta.desc || codeValue,
      type: codeLike.type || meta.type || "—",
      status: resolveIntentToken(codeLike.status || defaultIntent),
      source: typeof codeLike === "object" && codeLike.source ? codeLike.source : `CDI ${key.toUpperCase()}`,
      evidence: typeof codeLike === "object" ? codeLike.evidence : undefined,
    };
  });

const buildFallbackAdjudication = (key, text) => {
  const config = QUERY_CONFIG[key] || { candidates: [], label: key, context: "" };
  const rawText = answerText(text).trim();
  const strippedText = stripAnswerPrefix(rawText);
  const intent = resolveIntentToken(getClinicalSignalStatus(rawText, QUERY_CODE_MAP[key] || []));
  const dominantText = intent === "confirmed"
    ? rawText
    : extractDominantIntentText(strippedText || rawText, intent);
  const normalizedText = intent === "confirmed"
    ? dominantText
    : removeIcdMentions(dominantText, (QUERY_CODE_MAP[key] || []));
  const codes = decorateAdjudicatedCodes(
    key,
    inferCandidateCodes(key, normalizedText || text, intent).map((code) => ({
      code,
      status: intent,
      source: `CDI ${key.toUpperCase()}`,
      evidence: normalizedText || dominantText,
    })),
    intent,
  );

  return {
    key,
    intent,
    status: mapIntentToUiStatus(intent),
    icdStatus: intent,
    text: normalizedText || dominantText || strippedText || rawText,
    codes,
    rawResponse: rawText,
    source: "fallback",
    label: config.label,
  };
};

const buildStoredAnswer = (adjudication) => {
  if (!adjudication) return "";
  if (adjudication.intent === "pending") return adjudication.text || "";
  if (adjudication.intent === "declined") return `DECLINED — ${adjudication.text || adjudication.key}`;
  if (adjudication.intent === "suspected") return `CLARIFICATION — ${adjudication.text}`;

  const confirmedCodes = adjudication.codes
    .filter((code) => code.status === "confirmed")
    .map((code) => code.code);
  const prefix = confirmedCodes.length > 0 && !confirmedCodes.some((code) => containsIcdCode(adjudication.text, code))
    ? `${confirmedCodes.join(" + ")} — `
    : "";
  return `${prefix}${adjudication.text}`;
};

async function adjudicateCdiInput({ apiKey, key, text }) {
  const config = QUERY_CONFIG[key] || { label: key, context: "", candidates: [] };
  if (!apiKey) return buildFallbackAdjudication(key, text);

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a CDI adjudication engine embedded in an EHR.

Patient context:
${PATIENT_CONTEXT}

CDI item:
- key: ${key}
- label: ${config.label}
- current chart context: ${config.context}
- candidate codes: ${JSON.stringify(config.candidates)}

Your job:
1. Decide the physician intent as one of: confirmed, suspected, declined.
2. Rewrite the physician meaning as a single clinically precise sentence in normalizedText.
3. Return ONLY the ICD codes that should flow downstream from this specific response.

Hard rules:
- If the physician says things like "yet to be confirmed", "possible", "uncertain", or "reassess", intent must be suspected.
- If intent is suspected or declined, normalizedText must not contain ICD-10 codes.
- If intent is declined, codes must be [].
- Do not let prefilled suggestion text override a later uncertainty statement from the physician.
- For q4, include both N39.0 and B96.20 only when the physician is actually confirming both the source and organism.

Return ONLY JSON:
{"intent":"confirmed|suspected|declined","normalizedText":"...","codes":[{"code":"R65.21","status":"confirmed","evidence":"..."},{"code":"R65.20","status":"suspected","evidence":"..."}]}`,
          },
          {
            role: 'user',
            content: `Physician response: "${text}"`,
          },
        ],
        temperature: 0.05,
        max_tokens: 350,
        response_format: { type: "json_object" },
      }),
    });
    const data = await res.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    const intent = resolveIntentToken(parsed.intent);
    const normalizedText = intent === "confirmed"
      ? answerText(parsed.normalizedText || text).trim()
      : removeIcdMentions(
          answerText(parsed.normalizedText || extractDominantIntentText(text, intent)).trim(),
          config.candidates.map((candidate) => candidate.code),
        );
    const codes = decorateAdjudicatedCodes(key, parsed.codes, intent)
      .filter((code) => code.code);

    return {
      key,
      intent,
      status: mapIntentToUiStatus(intent),
      icdStatus: intent,
      text: normalizedText,
      codes: intent === "declined" ? [] : codes,
      rawResponse: answerText(text).trim(),
      source: "llm",
      label: config.label,
    };
  } catch {
    return buildFallbackAdjudication(key, text);
  }
}

const getAnswerAdjudication = (key, answers, adjudications = {}) =>
  adjudications[key] || buildFallbackAdjudication(key, answers[key] || "");

const getQueryKeyForCode = (code) => Object.entries(QUERY_CODE_MAP)
  .find(([, codes]) => codes.some((candidate) => sameIcdCode(candidate, code)))?.[0];

const coerceAiIcdStatuses = (codes = [], cdiResponseMap = {}, adjudications = {}) => {
  const sourceStatusMap = Object.fromEntries(
    Object.entries(cdiResponseMap).map(([key, value]) => [
      key,
      adjudications[key]?.intent || getClinicalSignalStatus(value.response, QUERY_CODE_MAP[key] || []),
    ]),
  );

  return (codes || []).map((code) => {
    const sourceKey = /Q([1-5])/i.exec(code.source || "")?.[1];
    const mappedKey = sourceKey ? `q${sourceKey}` : getQueryKeyForCode(code.code);
    const forcedStatus = mappedKey ? sourceStatusMap[mappedKey] : null;

    return forcedStatus && forcedStatus !== "pending"
      ? { ...code, icdStatus: forcedStatus }
      : code;
  });
};

function deriveDRG(answers, adjudications = {}) {
  const q1Adj = getAnswerAdjudication("q1", answers, adjudications);
  const q2Adj = getAnswerAdjudication("q2", answers, adjudications);
  const q3Adj = getAnswerAdjudication("q3", answers, adjudications);
  const q5Adj = getAnswerAdjudication("q5", answers, adjudications);

  // MCC-level diagnoses (drive DRG 870)
  const septicShockMCC  = q1Adj.intent === "confirmed" && q1Adj.codes.some((code) => code.code === "R65.21");
  const encephMCC       = q3Adj.intent === "confirmed" && q3Adj.codes.some((code) => code.code === "G93.41");

  // CC-level diagnoses (drive DRG 871 if no MCC)
  const akiCC           = q2Adj.intent === "confirmed" && q2Adj.codes.some((code) => code.code === "N17.9");
  const acidosisCC      = q5Adj.intent === "confirmed" && q5Adj.codes.some((code) => code.code === "E87.2");

  const hasMCC = septicShockMCC || encephMCC;
  const hasCC  = akiCC || acidosisCC;

  if (hasMCC) return {
    drg: "870", label: "Sepsis w/ MCC", wt: "1.8906",
    drivers: [
      septicShockMCC && "R65.21 Septic Shock (MCC)",
      encephMCC      && "G93.41 Encephalopathy (MCC)",
    ].filter(Boolean),
    color: "#065f46", bg: "#ecfdf5", border: "#6ee7b7",
  };
  if (hasCC) return {
    drg: "871", label: "Sepsis w/ CC", wt: "1.4080",
    drivers: [
      akiCC      && "N17.9 AKI (CC)",
      acidosisCC && "E87.2 Metabolic Acidosis (CC)",
    ].filter(Boolean),
    color: "#92400e", bg: "#fffbeb", border: "#fcd34d",
  };
  return {
    drg: "872", label: "Sepsis w/o CC/MCC", wt: "0.9869",
    drivers: ["No CC or MCC documented — queries unanswered or declined"],
    color: "#7f1d1d", bg: "#fef2f2", border: "#fca5a5",
  };
}

// ─── Real DRG Grouper API ───────────────────────────────────────────────────
const DRG_API_URL = 'http://localhost:8010/api/v1/drg/group';
const stripDot = c => c.replace(/\./g, '');

// Map current answers → ICD codes for the API call
const answersToICDs = (answers, adjudications = {}) => {
  const q1Adj = getAnswerAdjudication("q1", answers, adjudications);
  const q2Adj = getAnswerAdjudication("q2", answers, adjudications);
  const q3Adj = getAnswerAdjudication("q3", answers, adjudications);
  const q4Adj = getAnswerAdjudication("q4", answers, adjudications);
  const q5Adj = getAnswerAdjudication("q5", answers, adjudications);

  const q1ShockConfirmed = q1Adj.intent === 'confirmed' && q1Adj.codes.some((code) => code.code === 'R65.21');
  const q1SevereConfirmed = q1Adj.intent === 'confirmed' && q1Adj.codes.some((code) => code.code === 'R65.20');
  const q2Confirmed = q2Adj.intent === 'confirmed' && q2Adj.codes.some((code) => code.code === 'N17.9');
  const q3Confirmed = q3Adj.intent === 'confirmed' && q3Adj.codes.some((code) => code.code === 'G93.41');
  const q4Confirmed = q4Adj.intent === 'confirmed' && q4Adj.codes.some((code) => code.code === 'N39.0');
  const q5Confirmed = q5Adj.intent === 'confirmed' && q5Adj.codes.some((code) => code.code === 'E87.2');
  const hasB9620 = q4Adj.intent === 'confirmed' && q4Adj.codes.some((code) => code.code === 'B96.20');

  const principal = q1ShockConfirmed ? 'R65.21'
                  : q1SevereConfirmed ? 'R65.20'
                  : q2Confirmed       ? 'N17.9'
                  : 'A41.9';

  const secondary = [
    q1ShockConfirmed  && principal !== 'R65.21' && 'R65.21',
    q1SevereConfirmed && principal !== 'R65.20' && 'R65.20',
    q2Confirmed       && principal !== 'N17.9'  && 'N17.9',
    q3Confirmed       && 'G93.41',
    q4Confirmed       && 'N39.0',
    q4Confirmed && hasB9620 && 'B96.20',
    q5Confirmed       && 'E87.2',
    'E11.65', 'N18.3', 'I25.10',
  ].filter(Boolean);

  return { principal, secondary };
};

const callDRGAPI = async (answers, principalOverride = null, adjudications = {}) => {
  const { principal: autoPrincipal, secondary: autoSecondary } = answersToICDs(answers, adjudications);

  let principal = principalOverride || autoPrincipal;
  // When overriding principal, move the auto-principal to secondary and remove override from secondary
  let secondary = autoSecondary.filter(c => c !== principal);
  if (principalOverride && autoPrincipal !== principalOverride && !secondary.includes(autoPrincipal)) {
    secondary = [autoPrincipal, ...secondary];
  }

  try {
    const res = await fetch(DRG_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        principal_diagnosis: stripDot(principal),
        secondary_diagnoses: secondary.map(c => ({ code: stripDot(c), poa: 'Y' })),
        procedures: [],
        age_years: 68,
        sex: 'M',
        discharge_status: '01',
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
};

// Shape the raw API response into what the UI expects
const apiToDRGDisplay = (r) => {
  if (!r || r.error || !r.drg) return null;
  const sev = r.severity === 'MCC' ? 'MCC' : r.severity === 'CC' ? 'CC' : '';
  return {
    drg:     String(r.drg),
    label:   r.drg_description,
    wt:      r.relative_weight?.toFixed(4) ?? '—',
    gmlos:   r.gmlos,
    alos:    r.alos,
    severity: sev,
    mdc:     r.mdc_description,
    dxFlags: r.dx_flags || [],
    color:   sev === 'MCC' ? '#065f46' : sev === 'CC' ? '#92400e' : '#7f1d1d',
    bg:      sev === 'MCC' ? '#ecfdf5' : sev === 'CC' ? '#fffbeb' : '#fef2f2',
    border:  sev === 'MCC' ? '#6ee7b7' : sev === 'CC' ? '#fcd34d' : '#fca5a5',
  };
};

// ─── Day 0 IP — Agentic FHIR Re-sweep after OBS→IP conversion ───────────────
function FHIRDay0IPFeed() {
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    if (visible < 10) {
      const t = setTimeout(() => setVisible(v => v + 1), 450);
      return () => clearTimeout(t);
    }
  }, [visible]);

  const resources = [
    { type: "Encounter", code: "Encounter — class updated: EMER → IMP · Room 4W-412 Bed A assigned (FHIR R4)", time: "17:30", value: "ADT event fired · LOS clock: 0d 0h 43m", flag: "UPD", ai: "Encounter class change detected → DRG watch mode activated · Two-Midnight clock confirmed running · Case Mgmt alert dispatched" },
    { type: "Observation", code: "BP [mmHg] non-invasive (LOINC 55284-4)", time: "17:35", value: "MAP 72 mmHg (↑ from 54 on admission)", flag: "OK", ai: "MAP ≥65 achieved · Vasopressor weaning protocol eligible · Septic Shock still active — vasopressor still required" },
    { type: "Observation", code: "Lactate [Moles/vol] Blood — repeat (LOINC 2524-7)", time: "17:50", value: "3.8 mmol/L (↓ from 4.2 at 16:55)", flag: "H", ai: "Lactate trending down 9.5% · SEP-1 6h reassessment element met · R65.21 still supported — >2 mmol/L persists" },
    { type: "Observation", code: "Urine Output [mL] — hourly (LOINC 9192-6)", time: "17:45", value: "38 mL/hr (↑ from 8 mL/hr on admit)", flag: "LO", ai: "UO improving but still oliguric (<0.5 mL/kg/hr) · AKI Stage II (N17.9) persists · Monitor creatinine trend at 22:00" },
    { type: "Procedure", code: "Central venous catheter placement — right IJ (CPT 36556)", time: "18:05", value: "CVP line — confirmed by CXR at 18:20", flag: "OK", ai: "CVP access established → hemodynamic monitoring active · SEP-1 6h bundle element #5 fulfilled · IP medical necessity reinforced" },
    { type: "Observation", code: "Central venous pressure [mmHg] (LOINC 60985-9)", time: "18:25", value: "CVP 10 mmHg", flag: "OK", ai: "CVP 8–12 target met · Fluid resuscitation endpoint documented · Volume overload risk low — continue monitoring" },
    { type: "MedicationAdministration", code: "Norepinephrine gtt — dose update (RxNorm 7512)", time: "18:30", value: "0.08 → 0.06 mcg/kg/min · MAP holding 72", flag: "UPD", ai: "Vasopressor wean initiated · R65.21 (Septic Shock) still active — vasopressor dependency not resolved · MCC intact for DRG 870" },
    { type: "Observation", code: "Creatinine [Mass/vol] Serum — repeat (LOINC 2160-0)", time: "18:00", value: "2.9 mg/dL (↑ 0.1 from 2.8 at admission)", flag: "H", ai: "Creatinine not yet improving · AKI Stage II confirmed · Renal dose adjustments in effect · N17.9 coding remains valid" },
    { type: "Condition", code: "Problem List update — inpatient attending co-signs (FHIR R4 Condition)", time: "17:32", value: "R65.21 · N17.9 · G93.41 · E87.2 added", flag: "NEW", ai: "4 new diagnoses co-signed by Dr. Patel at IP conversion · CDI capture rate: 7/9 candidate codes · 2 queries still open" },
    { type: "DiagnosticReport", code: "CXR post-line placement (CPT 71046) + Blood Cx ×2 ordered", time: "18:20", value: "No PTX · Line tip at cavoatrial junction · Cx incubating", flag: "OK", ai: "CXR confirms line placement · Blood Cx ordered → organism identification pending · B96.20 (E. coli) anticipated from UA → payer denial defense bundle building" },
  ];

  const colorMap = { UPD: "#0066cc", NEW: "#7c3aed", H: "#cc6600", LO: "#0066cc", ABN: "#cc0000", OK: "#059669" };
  const typeBg = (t) => {
    if (t === "DiagnosticReport") return "#f0f4e0";
    if (t.startsWith("Medication")) return "#f0e8ff";
    if (t === "Condition") return "#e8f5e8";
    if (t === "Encounter") return "#fff8e0";
    if (t === "Procedure") return "#fde8ff";
    return "#f0f4fb";
  };

  return (
    <div style={{ marginBottom: 8 }}>
      {/* Day 0 IP trigger banner */}
      <div style={{ background: "linear-gradient(180deg,#065f46,#034433)", border: "1px solid #6ee7b7", padding: "6px 12px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#a7f3d0", fontSize: 9, fontFamily: "Tahoma", fontWeight: 700, background: "rgba(16,185,129,0.2)", border: "1px solid rgba(16,185,129,0.4)", padding: "1px 7px" }}>AGENT</span>
        <span style={{ color: "#fff", fontSize: 10, fontFamily: "Tahoma", fontWeight: 600 }}>Status changed: OBS → INPATIENT · Docstribe firing Day 0 IP FHIR sweep automatically</span>
        <span style={{ color: "#6ee7b7", fontSize: 9, fontFamily: "Tahoma" }}>Encounter class: IMP · Room 4W-412 · Querying delta resources since 16:47</span>
        <span style={{ marginLeft: "auto", color: "#6ee7b7", fontSize: 9, fontFamily: "Tahoma" }}>Re-scanning CDR for new labs, vitals, orders →</span>
        {visible < resources.length && <span style={{ width: 8, height: 8, borderRadius: 4, background: "#10b981", animation: "pulse 1s infinite", flexShrink: 0 }} />}
      </div>

      <CernerSection title="FHIR R4 Day 0 IP Re-sweep — Auto-Triggered by ADT Status Change · Cerner CDR">
        <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
          <AIPulse label={visible < resources.length ? "SCANNING — Delta Resources Since Admission" : "SWEEP COMPLETE"} color={visible < resources.length ? "amber" : "green"} />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Patient: 00000001 · IP Day 0 · {visible}/{resources.length} delta resources loaded</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8" }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)", position: "sticky", top: 0 }}>
              {["Resource", "Clinical Code (FHIR)", "Time", "Value", "Flag", "Docstribe Agent Assessment"].map(h => (
                <th key={h} style={{ padding: "3px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {resources.slice(0, visible).map((r, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb", animation: i === visible - 1 ? "fadeIn 0.4s ease" : "none" }}>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec" }}>
                  <span style={{ background: typeBg(r.type), border: "1px solid #c8d4e0", padding: "1px 4px", fontSize: 8, fontWeight: 700, color: "#003366" }}>
                    {r.type.replace("MedicationAdministration", "MedAdmin").replace("MedicationRequest", "MedReq").replace("DiagnosticReport", "DxReport")}
                  </span>
                </td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#333" }}>{r.code}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9.5 }}>{r.time}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 10, fontWeight: 600 }}>{r.value}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: colorMap[r.flag] || "#333", textAlign: "center" }}>{r.flag}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#065f46", fontStyle: "italic" }}>{r.ai}</td>
              </tr>
            ))}
            {visible < resources.length && (
              <tr>
                <td colSpan={6} style={{ padding: "4px 8px", background: "#f0fdf4", fontFamily: "Tahoma", fontSize: 9, color: "#059669" }}>
                  <span style={{ animation: "pulse 1s infinite", display: "inline-block" }}>●</span>
                  {" "} Fetching {resources.length - visible} more delta resources from Cerner FHIR R4 endpoint...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </CernerSection>

      {visible >= resources.length && (
        <DocstribeOverlay title="Day 0 IP Sweep Complete — 10 Delta Resources · Agent Assessment Updated">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 8 }}>
            {[
              { l: "Status Trend", v: "↑", sub: "MAP 72 · UO 38/hr", c: "#059669" },
              { l: "Vasopressor", v: "ACT", sub: "Wean 0.06 mcg — MCC intact", c: "#cc0000" },
              { l: "AKI", v: "Stg II", sub: "Cr 2.9 · UO oliguric", c: "#d97706" },
              { l: "SEP-1 Bundle", v: "90%", sub: "6h elements — 1 open", c: "#7c3aed" },
              { l: "DRG Hold", v: "870", sub: "R65.21 MCC confirmed", c: "#065f46" },
            ].map(k => (
              <div key={k.l} style={{ border: "1px solid #aab8c8", padding: "5px 6px", textAlign: "center", background: "#f0fdf4" }}>
                <div style={{ fontSize: 8, color: "#666" }}>{k.l}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: k.c, fontFamily: "Courier New" }}>{k.v}</div>
                <div style={{ fontSize: 8, color: "#666" }}>{k.sub}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 10, color: "#444", lineHeight: 1.7 }}>
            Day 0 IP delta scan complete. Docstribe detected <strong>hemodynamic improvement</strong> (MAP 54 → 72, lactate 4.2 → 3.8) but vasopressor dependency persists — <strong>R65.21 MCC remains active</strong>.
            AKI Stage II holding at Cr 2.9 · Central line placed, CVP 10 mmHg · SEP-1 6h bundle 90% complete.
            Agent will re-query at <strong>06:00 (Day 1 rounds)</strong> for culture results, overnight labs, and CDI gap closure.
          </div>
        </DocstribeOverlay>
      )}
    </div>
  );
}

// ─── Derive documented ICD codes from CDI answers ────────────────────────────
// addendumStateRef — passed in when available so ICD status reflects LLM-determined state
function deriveICDCodes(answers, addendumSnap = {}, adjudications = {}) {
  const q1 = answerText(answers.q1);
  const q2 = answerText(answers.q2);
  const q3 = answerText(answers.q3);
  const q4 = answerText(answers.q4);
  const q5 = answerText(answers.q5);

  const hasAnswer = (key) => Object.prototype.hasOwnProperty.call(answers, key) || !!addendumSnap[key] || !!adjudications[key];
  const getStatus = (key, q, expectedCodes = []) => {
    if (adjudications[key]?.intent) return adjudications[key].intent;
    const ad = addendumSnap[key];
    if (ad?.icdStatus) return ad.icdStatus;
    if (!q) return hasAnswer(key) ? 'pending' : null;
    return getClinicalSignalStatus(q, expectedCodes);
  };

  const s1 = getStatus('q1', q1, ['R65.21', 'R65.20']);
  const s2 = getStatus('q2', q2, ['N17.9']);
  const s3 = getStatus('q3', q3, ['G93.41']);
  const s4 = getStatus('q4', q4, ['N39.0', 'B96.20']);
  const s5 = getStatus('q5', q5, ['E87.2']);

  const hasR6521 = containsIcdCode(q1, "R65.21");
  const hasR6520 = containsIcdCode(q1, "R65.20");
  const hasN179  = containsIcdCode(q2, "N17.9") || /aki stage|acute kidney injury/i.test(q2);
  const hasG9341 = containsIcdCode(q3, "G93.41") || /encephalopathy/i.test(q3);
  const hasN390  = containsIcdCode(q4, "N39.0") || /\buti\b|urinary tract infection/i.test(q4);
  const hasB9620 = containsIcdCode(q4, "B96.20") || /e\.?\s*coli|esbl/i.test(q4);
  const hasE872  = containsIcdCode(q5, "E87.2") || /metabolic acidosis|anion gap/i.test(q5);

  const codes = [];
  const pushAdjudicatedCodes = (key) => {
    if (!adjudications[key]) return false;
    const adjudication = getAnswerAdjudication(key, answers, adjudications);
    if (adjudication.intent === 'declined') return true;
    if (adjudication.codes.length === 0 && adjudication.intent !== 'pending') return true;
    adjudication.codes.forEach((code) => {
      codes.push({
        code: code.code,
        desc: code.desc,
        type: code.type,
        source: code.source || `CDI ${key.toUpperCase()}`,
        documented: code.status === 'confirmed',
        icdStatus: code.status,
      });
    });
    return true;
  };

  // Q1 — Sepsis/Shock
  if (!pushAdjudicatedCodes('q1') && s1 && s1 !== 'declined') {
    if (s1 === 'pending') {
      codes.push({ code: "R65.21", desc: "Septic Shock",  type: "MCC", source: "CDI Q1", documented: false, icdStatus: 'pending' });
    } else if (hasR6521) {
      codes.push({ code: "R65.21", desc: "Septic Shock",  type: "MCC", source: "CDI Q1", documented: s1 === 'confirmed', icdStatus: s1 });
    } else if (hasR6520) {
      codes.push({ code: "R65.20", desc: "Severe Sepsis", type: "CC",  source: "CDI Q1", documented: s1 === 'confirmed', icdStatus: s1 });
    } else if (s1 === 'confirmed') {
      // Physician confirmed with custom text — mark as confirmed even without exact code
      codes.push({ code: "R65.21", desc: "Septic Shock", type: "MCC", source: "CDI Q1", documented: true, icdStatus: 'confirmed' });
    } else if (s1 === 'suspected') {
      codes.push({ code: "R65.21", desc: "Septic Shock", type: "MCC", source: "CDI Q1", documented: false, icdStatus: 'suspected' });
    }
  }

  // Q2 — AKI
  if (!pushAdjudicatedCodes('q2') && s2 && s2 !== 'declined') {
    if (s2 === 'pending') {
      codes.push({ code: "N17.9", desc: "Acute Kidney Injury", type: "CC", source: "CDI Q2", documented: false, icdStatus: 'pending' });
    } else {
      codes.push({ code: "N17.9", desc: "Acute Kidney Injury", type: "CC", source: "CDI Q2", documented: s2 === 'confirmed' && hasN179, icdStatus: s2 });
    }
  }

  // Q3 — Encephalopathy
  if (!pushAdjudicatedCodes('q3') && s3 && s3 !== 'declined') {
    if (s3 === 'pending') {
      codes.push({ code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC", source: "CDI Q3", documented: false, icdStatus: 'pending' });
    } else {
      codes.push({ code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC", source: "CDI Q3", documented: s3 === 'confirmed' && hasG9341, icdStatus: s3 });
    }
  }

  // Q4 — UTI sepsis source + organism
  if (!pushAdjudicatedCodes('q4') && s4 && s4 !== 'declined') {
    if (s4 === 'pending') {
      codes.push({ code: "N39.0", desc: "Urinary Tract Infection", type: "—", source: "CDI Q4", documented: false, icdStatus: 'pending' });
    } else if (hasN390 || s4 === 'confirmed' || s4 === 'suspected') {
      codes.push({ code: "N39.0", desc: "Urinary Tract Infection", type: "—", source: "CDI Q4", documented: s4 === 'confirmed' && hasN390, icdStatus: s4 });
      if (hasB9620 && s4 === 'confirmed') {
        codes.push({ code: "B96.20", desc: "E. coli as Cause of Diseases Classified Elsewhere", type: "—", source: "CDI Q4", documented: true, icdStatus: s4 });
      }
    }
  }

  // Q5 — Metabolic acidosis
  if (!pushAdjudicatedCodes('q5') && s5 && s5 !== 'declined') {
    if (s5 === 'pending') {
      codes.push({ code: "E87.2", desc: "Metabolic Acidosis", type: "CC", source: "CDI Q5", documented: false, icdStatus: 'pending' });
    } else {
      codes.push({ code: "E87.2", desc: "Metabolic Acidosis", type: "CC", source: "CDI Q5", documented: s5 === 'confirmed' && hasE872, icdStatus: s5 });
    }
  }

  // Comorbidities — always confirmed from H&P
  codes.push(
    { code: "E11.65", desc: "T2DM w/ Hyperglycemia", type: "CC", source: "H&P", documented: true, icdStatus: 'confirmed' },
    { code: "N18.3",  desc: "CKD Stage 3",            type: "CC", source: "H&P", documented: true, icdStatus: 'confirmed' },
    { code: "I25.10", desc: "CAD",                    type: "CC", source: "H&P", documented: true, icdStatus: 'confirmed' },
  );

  return codes;
}

// ─── LOS Assessment Card — AI-generated clinical progression, physician attests ─
function LosAssessmentCard() {
  const [phase, setPhase]       = useState('grounding'); // grounding | structuring | ready | attested
  const [drivers, setDrivers]   = useState([]);
  const [losRange, setLosRange] = useState('');
  const [twoMid,  setTwoMid]    = useState(null);
  const [modifyMode, setModifyMode] = useState(null); // null | 'choose' | 'speak' | 'type'
  const [modifyText, setModifyText] = useState('');
  const [dictating,  setDictating]  = useState(false);
  const [dictDone,   setDictDone]   = useState(false);

  const DRIVER_ICONS = {
    vasopressor: '💊', antibiotic: '💉', culture: '🧪',
    aki: '🫘', encephalopathy: '🧠', monitoring: '📊',
    default: '📌',
  };

  useEffect(() => { runLosAnalysis(); }, []);

  const runLosAnalysis = async () => {
    setPhase('grounding');
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;

    let groundedContext = '';

    // Step 1 — Gemini Search: ground in CMS Two-Midnight & clinical guidelines
    if (geminiKey) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text:
                "Search for: CMS Two-Midnight Rule expected LOS criteria for septic shock with vasopressor requirement. What are the clinical factors that justify inpatient admission duration? Include typical vasopressor wean duration, IV antibiotic course length for sepsis, AKI monitoring requirements. Return key clinical timeframes only."
              }] }],
              tools: [{ google_search: {} }],
            }),
          }
        );
        const gData = await geminiRes.json();
        groundedContext = gData.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch { groundedContext = ''; }
    }

    setPhase('structuring');

    // Step 2 — OpenAI: structure into JSON tags using grounded context
    if (openaiKey) {
      try {
        const sysPrompt = `You are Docstribe Intelligence — a clinical LOS assessment engine.
Using the patient context and any grounded clinical guidelines, generate a structured Expected LOS assessment.

Patient:
${PATIENT_CONTEXT}

Grounded clinical context:
${groundedContext || "Standard septic shock guidelines: vasopressor wean 2-4 days, IV antibiotics 5-7 days, cultures 24-48h, AKI monitoring 3-5 days."}

Return ONLY valid JSON in this exact shape — no markdown, no extra text:
{
  "los_range": "X–Y days",
  "two_midnight_met": true,
  "drivers": [
    { "type": "vasopressor", "label": "Vasopressor wean", "detail": "Norepi 0.08 mcg/kg/min → goal-directed MAP", "est": "2–3 days" },
    { "type": "antibiotic",  "label": "IV antibiotics",   "detail": "Pip/Tazo → de-escalate per culture", "est": "5–7 days" },
    { "type": "culture",     "label": "Cultures pending",  "detail": "Blood ×2 · Urine Cx drawn", "est": "12–48h" },
    { "type": "aki",         "label": "AKI recovery",      "detail": "Cr 2.8 from 1.4 — KDIGO II", "est": "3–5 days" },
    { "type": "encephalopathy", "label": "Mental status",  "detail": "GCS 13 — sepsis-associated", "est": "with treatment" }
  ]
}`;

        const oRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: sysPrompt },
              { role: 'user',   content: 'Generate the LOS assessment JSON.' },
            ],
            temperature: 0.1, max_tokens: 400,
            response_format: { type: "json_object" },
          }),
        });
        const oData = await oRes.json();
        const parsed = JSON.parse(oData.choices[0].message.content);
        setLosRange(parsed.los_range || '4–6 days');
        setTwoMid(parsed.two_midnight_met !== false);
        setDrivers(parsed.drivers || FALLBACK_DRIVERS);
      } catch { applyFallback(); }
    } else {
      await new Promise(r => setTimeout(r, 1200));
      applyFallback();
    }
    setPhase('ready');
  };

  const applyFallback = () => {
    setLosRange('4–6 days');
    setTwoMid(true);
    setDrivers(FALLBACK_DRIVERS);
  };

  const removeDriver = (i) => setDrivers(d => d.filter((_, idx) => idx !== i));

  const startDictate = () => {
    setDictating(true); setDictDone(false);
    setTimeout(() => {
      setDictating(false); setDictDone(true);
      setModifyText("patient still on vasopressors, cultures still pending, expect 5 to 6 days at minimum");
    }, 2200);
  };

  const applyModification = async (text) => {
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (openaiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are Docstribe Intelligence. Update the LOS assessment based on physician input. Return ONLY valid JSON: { "los_range": "...", "drivers": [...same shape as before...] }` },
              { role: 'user',   content: `Current: los_range="${losRange}", drivers=${JSON.stringify(drivers)}. Physician says: "${text}". Update accordingly.` },
            ],
            temperature: 0.1, max_tokens: 300,
            response_format: { type: "json_object" },
          }),
        });
        const data = await res.json();
        const p = JSON.parse(data.choices[0].message.content);
        if (p.los_range) setLosRange(p.los_range);
        if (p.drivers)   setDrivers(p.drivers);
      } catch {}
    } else {
      setModifyText('');
    }
    setModifyMode(null); setDictDone(false); setModifyText('');
  };

  const typeColors = {
    vasopressor:    { bg: "#f5f3ff", color: "#5b21b6", border: "#a78bfa" },
    antibiotic:     { bg: "#f0fdf4", color: "#065f46", border: "#6ee7b7" },
    culture:        { bg: "#ecfeff", color: "#0e7490", border: "#67e8f9" },
    aki:            { bg: "#fff7ed", color: "#c2410c", border: "#fdba74" },
    encephalopathy: { bg: "#eff6ff", color: "#1e40af", border: "#93c5fd" },
    monitoring:     { bg: "#fafafa", color: "#374151", border: "#d1d5db" },
    default:        { bg: "#f8fafc", color: "#475569", border: "#cbd5e1" },
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 4, marginBottom: 6, overflow: "hidden" }}>

      {/* Header */}
      <div style={{ padding: "6px 10px", background: "linear-gradient(135deg,#1e293b,#334155)", display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ fontSize: 12 }}>📅</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#fff" }}>Expected Length of Stay</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.55)", marginLeft: 2 }}>Docstribe Intelligence</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: phase === 'ready' || phase === 'attested' ? "#4ade80" : "#fbbf24", animation: phase === 'grounding' || phase === 'structuring' ? "pulse 0.8s infinite" : "none", display: "inline-block" }} />
          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "rgba(255,255,255,0.6)" }}>
            {phase === 'grounding' ? "Analysing clinical picture…" : phase === 'structuring' ? "Structuring assessment…" : phase === 'attested' ? "Attested" : "Ready"}
          </span>
        </span>
      </div>

      <div style={{ padding: "8px 10px" }}>

        {/* Loading phases */}
        {(phase === 'grounding' || phase === 'structuring') && (
          <div style={{ padding: "8px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#0ea5e9", animation: "pulse 0.8s infinite", display: "inline-block" }} />
              <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#0284c7" }}>
                {phase === 'grounding' ? "Analysing clinical guidelines…" : "Structuring assessment…"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              {["Vasopressor", "Antibiotics", "AKI", "Cultures"].map(l => (
                <div key={l} style={{ padding: "3px 9px", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontFamily: "Tahoma", fontSize: 8.5, color: "#94a3b8" }}>{l}</div>
              ))}
            </div>
          </div>
        )}

        {/* Ready / Attested state */}
        {(phase === 'ready' || phase === 'attested') && (
          <>
            {/* LOS range + Two-Midnight badge */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span style={{ fontFamily: "'Courier New', monospace", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{losRange}</span>
                <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#64748b" }}>expected inpatient stay</span>
              </div>
              {twoMid && (
                <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#065f46", background: "#f0fdf4", border: "1px solid #6ee7b7", padding: "2px 8px", borderRadius: 10, fontWeight: 700 }}>
                  ✓ Two-Midnight criteria met
                </span>
              )}
            </div>

            {/* Clinical driver chips */}
            <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#94a3b8", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.4 }}>Clinical drivers</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: phase === 'attested' ? 6 : 10 }}>
              {drivers.map((d, i) => {
                const c = typeColors[d.type] || typeColors.default;
                const icon = DRIVER_ICONS[d.type] || DRIVER_ICONS.default;
                return (
                  <div key={i} style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    background: c.bg, border: `1px solid ${c.border}`,
                    borderRadius: 4, padding: "4px 8px",
                  }}>
                    <span style={{ fontSize: 10 }}>{icon}</span>
                    <div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: c.color }}>{d.label}</div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#64748b" }}>{d.detail} · <span style={{ fontWeight: 600 }}>{d.est}</span></div>
                    </div>
                    {phase !== 'attested' && (
                      <span onClick={() => removeDriver(i)} style={{ cursor: "pointer", color: "#94a3b8", fontSize: 9, marginLeft: 2, lineHeight: 1 }}>✕</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modify panel */}
            {phase !== 'attested' && modifyMode && (
              <div style={{ marginBottom: 8, border: "1px solid #7dd3fc", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ padding: "4px 9px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#fff", fontWeight: 600 }}>Docstribe Intelligence</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.7)" }}>will update the assessment</span>
                  <button onClick={() => { setModifyMode(null); setDictDone(false); setModifyText(''); }} style={{ marginLeft: "auto", padding: "1px 6px", background: "rgba(255,255,255,0.15)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>✕</button>
                </div>
                <div style={{ padding: "8px 10px", background: "#f0f9ff" }}>
                  {modifyMode === 'choose' && (
                    <div style={{ display: "flex", gap: 7 }}>
                      <button onClick={() => { setModifyMode('speak'); startDictate(); }} style={{ flex: 1, padding: "9px 0", background: "linear-gradient(135deg,#6d28d9,#4c1d95)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10, fontWeight: 600, cursor: "pointer", borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>🎤 Speak</button>
                      <button onClick={() => setModifyMode('type')} style={{ flex: 1, padding: "9px 0", background: "#fff", color: "#0284c7", border: "1px solid #7dd3fc", fontFamily: "Tahoma", fontSize: 10, fontWeight: 600, cursor: "pointer", borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>✏ Type</button>
                    </div>
                  )}
                  {modifyMode === 'speak' && (
                    dictating ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#cc0000", animation: "pulse 0.6s infinite", display: "inline-block" }} />
                        <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#cc0000", fontWeight: 600 }}>Listening…</span>
                        <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>speak your assessment</span>
                      </div>
                    ) : dictDone ? (
                      <>
                        <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#0284c7", fontWeight: 600, marginBottom: 4 }}>Transcribed:</div>
                        <textarea value={modifyText} onChange={e => setModifyText(e.target.value)}
                          style={{ width: "100%", height: 46, fontFamily: "Tahoma", fontSize: 9.5, padding: "4px 7px", border: "1px solid #7dd3fc", resize: "none", boxSizing: "border-box", marginBottom: 6 }} />
                        <div style={{ display: "flex", gap: 5 }}>
                          <button onClick={() => applyModification(modifyText)} style={{ padding: "5px 12px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2, fontWeight: 600 }}>Update</button>
                          <button onClick={() => { setDictDone(false); setModifyText(''); startDictate(); }} style={{ padding: "5px 9px", background: "#fff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Re-record</button>
                        </div>
                      </>
                    ) : null
                  )}
                  {modifyMode === 'type' && (
                    <>
                      <textarea autoFocus value={modifyText} onChange={e => setModifyText(e.target.value)}
                        placeholder="e.g. patient still vasopressor-dependent, expect longer stay…"
                        style={{ width: "100%", height: 46, fontFamily: "Tahoma", fontSize: 9.5, padding: "4px 7px", border: "1px solid #7dd3fc", resize: "vertical", boxSizing: "border-box", marginBottom: 6 }} />
                      <div style={{ display: "flex", gap: 5 }}>
                        <button onClick={() => applyModification(modifyText)} disabled={modifyText.trim().length < 5} style={{ padding: "5px 12px", background: modifyText.trim().length >= 5 ? "linear-gradient(135deg,#0ea5e9,#0284c7)" : "#e5e7eb", color: modifyText.trim().length >= 5 ? "#fff" : "#9ca3af", border: "none", fontFamily: "Tahoma", fontSize: 9, cursor: modifyText.trim().length >= 5 ? "pointer" : "default", borderRadius: 2, fontWeight: 600 }}>Update</button>
                        <button onClick={() => setModifyMode('choose')} style={{ padding: "5px 9px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Back</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Action row */}
            {phase !== 'attested' ? (
              <div style={{ display: "flex", gap: 7 }}>
                <button onClick={() => setPhase('attested')} style={{ flex: 1, padding: "8px 0", background: "linear-gradient(180deg,#059669,#047857)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, cursor: "pointer", borderRadius: 3 }}>
                  ✓ Attest to this assessment
                </button>
                {!modifyMode && (
                  <button onClick={() => setModifyMode('choose')} style={{ padding: "8px 12px", background: "#f0f9ff", color: "#0284c7", border: "1px solid #7dd3fc", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 600, cursor: "pointer", borderRadius: 3 }}>✏/🎤 Modify</button>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#059669", fontWeight: 600 }}>✓ Attested — Dr. Patel · {new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                <button onClick={() => setPhase('ready')} style={{ marginLeft: "auto", padding: "3px 9px", background: "#fff", color: "#9ca3af", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>Edit</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const FALLBACK_DRIVERS = [
  { type: "vasopressor",    label: "Vasopressor wean",     detail: "Norepi 0.08 mcg/kg/min → MAP goal",    est: "2–3 days" },
  { type: "antibiotic",     label: "IV antibiotics",        detail: "Pip/Tazo → de-escalate per culture",    est: "5–7 days" },
  { type: "culture",        label: "Cultures pending",      detail: "Blood ×2 · Urine Cx drawn",             est: "12–48h"   },
  { type: "aki",            label: "AKI recovery",          detail: "Cr 2.8 from 1.4 — KDIGO Stage II",     est: "3–5 days" },
  { type: "encephalopathy", label: "Mental status",         detail: "GCS 13 — sepsis-associated",            est: "with treatment" },
];

// ─── Supporting Evidence Card — editable, with OpenAI suggestions ────────────
function SupportingEvidenceCard({ icon, text, sources }) {
  const [mode, setMode] = useState(null);          // null | 'edit' | 'dictate'
  const [customText, setCustomText] = useState('');
  const [confirmedText, setConfirmedText] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [dictDone, setDictDone] = useState(false);

  const displayText = confirmedText || text;
  const isEdited = !!confirmedText;

  const getAISuggestions = async () => {
    setAiLoading(true);
    setAiSuggestions(null);
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are a clinical documentation specialist. Here is the full patient context:\n${PATIENT_CONTEXT}\n\nGenerate concise, clinically precise inpatient admission justifications — single sentences, appropriate for a physician attestation.` },
              { role: 'user', content: `The physician wants to modify this inpatient admission evidence statement:\n"${displayText}"\n\nGenerate exactly 3 alternative phrasings that are clinically accurate for this patient. Vary the angle — one focused on the lab data, one on the clinical intervention, one on the risk of deterioration. Return ONLY a JSON array of 3 strings, no extra text.` }
            ],
            temperature: 0.3, max_tokens: 350,
          }),
        });
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content.trim());
        setAiSuggestions(parsed);
      } catch {
        setAiSuggestions(FALLBACK_SUGGESTIONS[text] || DEFAULT_FALLBACKS);
      }
    } else {
      // No API key — use curated fallbacks
      await new Promise(r => setTimeout(r, 900)); // simulate latency
      setAiSuggestions(FALLBACK_SUGGESTIONS[text] || DEFAULT_FALLBACKS);
    }
    setAiLoading(false);
  };

  const startDictate = () => {
    setDictating(true);
    setDictDone(false);
    setTimeout(() => { setDictating(false); setDictDone(true); setCustomText(displayText); }, 2200);
  };

  const confirm = (val) => {
    if (val && val.trim()) { setConfirmedText(val.trim()); setMode(null); setCustomText(''); setAiSuggestions(null); setDictDone(false); }
  };

  // ── Default view ──
  if (!mode) return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 4, marginBottom: 6, overflow: "hidden" }}>
      <div style={{ padding: "7px 10px", display: "flex", gap: 10, alignItems: "flex-start" }}>
        <span style={{ fontSize: 13, flexShrink: 0, marginTop: 1 }}>{icon}</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#1a1a1a", lineHeight: 1.5, fontWeight: 600, flex: 1 }}>
          {displayText}
          {isEdited && <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", fontWeight: 400, marginLeft: 6, fontStyle: "italic" }}>edited</span>}
        </span>
        <button onClick={() => { setCustomText(displayText); setMode('edit'); }} style={{
          flexShrink: 0, padding: "2px 8px", background: "transparent", color: "#9ca3af",
          border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2,
        }}>Edit</button>
      </div>
      <div style={{ padding: "0 10px 7px 33px", display: "flex", flexWrap: "wrap", gap: 4 }}>
        {sources.map((s, i) => (
          <div key={i} style={{ display: "inline-flex", gap: 4, background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 2, padding: "2px 6px" }}>
            <span style={{ fontSize: 7.5, fontWeight: 700, color: s.color, whiteSpace: "nowrap" }}>{s.label}</span>
            {s.detail && <span style={{ fontSize: 7.5, color: "#555", fontStyle: "italic" }}>{s.detail}</span>}
          </div>
        ))}
      </div>
    </div>
  );

  // ── Edit mode ──
  if (mode === 'edit') return (
    <div style={{ border: "1px solid #93c5fd", borderRadius: 4, marginBottom: 6, overflow: "hidden", background: "#f8faff" }}>
      <div style={{ padding: "6px 10px", background: "#eff6ff", borderBottom: "1px solid #bfdbfe", display: "flex", gap: 6, alignItems: "center" }}>
        <span style={{ fontSize: 13 }}>{icon}</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#1e40af", flex: 1 }}>Edit this justification or get AI-suggested alternatives:</span>
        <button onClick={() => { setMode(null); setCustomText(''); setAiSuggestions(null); }} style={{ padding: "1px 7px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>Cancel</button>
      </div>
      <div style={{ padding: "10px 12px" }}>
        {/* Textarea */}
        <textarea
          autoFocus
          value={customText}
          onChange={e => setCustomText(e.target.value)}
          style={{ width: "100%", height: 60, fontFamily: "Tahoma", fontSize: 10, padding: "5px 7px", border: "1px solid #93c5fd", resize: "vertical", boxSizing: "border-box", color: "#222", background: "#fff", lineHeight: 1.55 }}
        />
        <div style={{ display: "flex", gap: 5, marginTop: 5, flexWrap: "wrap" }}>
          <button onClick={() => confirm(customText)} disabled={customText.trim().length < 5} style={{ padding: "5px 12px", background: customText.trim().length >= 5 ? "linear-gradient(180deg,#059669,#047857)" : "#e5e7eb", color: customText.trim().length >= 5 ? "#fff" : "#9ca3af", border: "none", fontFamily: "Tahoma", fontSize: 9.5, cursor: customText.trim().length >= 5 ? "pointer" : "default", borderRadius: 2 }}>
            Use this
          </button>
          <button onClick={() => { setMode('dictate'); startDictate(); }} style={{ padding: "5px 10px", background: "#f5f3ff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2 }}>
            🎤 Dictate
          </button>
          <button onClick={getAISuggestions} disabled={aiLoading} style={{ padding: "5px 10px", background: aiLoading ? "#f3f4f6" : "#fff", color: aiLoading ? "#9ca3af" : "#1e40af", border: "1px solid #93c5fd", fontFamily: "Tahoma", fontSize: 9.5, cursor: aiLoading ? "default" : "pointer", borderRadius: 2 }}>
            {aiLoading ? "Thinking…" : "✨ Suggest alternatives"}
          </button>
        </div>

        {/* AI suggestions */}
        {aiSuggestions && (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#888", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.3 }}>AI-suggested alternatives — click to use</div>
            {aiSuggestions.map((s, i) => (
              <div key={i} onClick={() => confirm(s)} style={{ padding: "6px 8px", marginBottom: 4, border: "1px solid #bfdbfe", background: "#fff", cursor: "pointer", fontFamily: "Tahoma", fontSize: 9.5, color: "#1e3a5f", lineHeight: 1.5, borderRadius: 2 }}
                onMouseEnter={e => e.currentTarget.style.background = "#eff6ff"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}
              >
                {s}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ── Dictate mode ──
  return (
    <div style={{ border: "1px solid #a78bfa", borderRadius: 4, marginBottom: 6, overflow: "hidden", background: "#faf5ff" }}>
      <div style={{ padding: "6px 10px", background: "#f5f3ff", borderBottom: "1px solid #a78bfa", display: "flex", gap: 6, alignItems: "center" }}>
        <span style={{ fontSize: 13 }}>{icon}</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#5b21b6", flex: 1 }}>Ambient capture</span>
      </div>
      <div style={{ padding: "10px 12px" }}>
        {dictating && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#cc0000", animation: "pulse 0.6s infinite", display: "inline-block" }} />
            <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#cc0000", fontWeight: 600 }}>Listening… speak your justification</span>
            <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>Ambient capture active</span>
          </div>
        )}
        {dictDone && (
          <div>
            <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#5b21b6", fontWeight: 700, marginBottom: 5 }}>Transcribed — review and edit before saving:</div>
            <textarea value={customText} onChange={e => setCustomText(e.target.value)} style={{ width: "100%", height: 56, fontFamily: "Tahoma", fontSize: 10, padding: "5px 7px", border: "1px solid #a78bfa", resize: "vertical", boxSizing: "border-box", color: "#222", background: "#fff", lineHeight: 1.5 }} />
            <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
              <button onClick={() => confirm(customText)} style={{ padding: "5px 12px", background: "linear-gradient(180deg,#059669,#047857)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2 }}>Use this</button>
              <button onClick={() => setMode('edit')} style={{ padding: "5px 10px", background: "#fff", color: "#374151", border: "1px solid #d1d5db", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2 }}>Edit text</button>
              <button onClick={() => { setDictDone(false); setCustomText(''); startDictate(); }} style={{ padding: "5px 10px", background: "#fff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2 }}>Re-record</button>
              <button onClick={() => { setMode(null); setDictDone(false); setCustomText(''); }} style={{ padding: "5px 10px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2 }}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Curated fallbacks when no API key is present
const FALLBACK_SUGGESTIONS = {
  "Vasopressor-dependent — Norepinephrine 0.08 mcg/kg/min active": [
    "Hemodynamic instability requiring continuous vasopressor support — norepinephrine 0.08 mcg/kg/min to maintain MAP ≥65 despite 30 mL/kg IVF resuscitation.",
    "Septic shock with refractory hypotension — lactate 4.2 mmol/L, vasopressor requirement precludes safe management in observation status.",
    "Cardiovascular organ dysfunction (Sepsis-3): vasopressor-dependent MAP, inadequate without ICU-level hemodynamic monitoring and titration.",
  ],
  "Expected LOS 4–6 days — Two-Midnight criteria satisfied": [
    "Clinical trajectory — vasopressor wean, IV antibiotics, and AKI recovery — requires 4–6 days of inpatient management; Two-Midnight threshold clearly met.",
    "Septic shock with multi-organ dysfunction: blood cultures pending (12–48h), minimum 5-day IV antibiotic course, serial organ function monitoring — all require inpatient level of care.",
    "Physician expectation at time of admission: ≥2 midnights of medically necessary care based on septic shock severity, pending cultures, and vasopressor requirement.",
  ],
  "3 organ dysfunctions: renal · circulatory · CNS": [
    "Multi-organ dysfunction syndrome: cardiovascular (vasopressor-dependent), renal (AKI KDIGO II, Cr 2.8), and CNS (GCS 13, metabolic encephalopathy) — SOFA score 8.",
    "Sepsis-associated organ failure affecting 3 systems: hemodynamic instability, acute kidney injury requiring renal-dose antibiotic adjustment, and altered mental status.",
    "Three-system organ dysfunction in septic shock — renal: AKI Stage II; circulatory: MAP 54 requiring vasopressor; CNS: GCS 13, metabolic encephalopathy — hospital-level monitoring required.",
  ],
};
const DEFAULT_FALLBACKS = [
  "Clinical condition supports inpatient-level care — hospital monitoring required for safe management.",
  "Severity of illness and intensity of service require acute inpatient resources.",
  "Physician assessment: patient requires care that cannot safely be provided in observation or outpatient setting.",
];

// ─── Criteria Tab Content — handles met + missing criteria uniformly ──────────
function CriteriaTabContent({ bg, criteria, criteriaDocState, openKey, setOpenKey, customText, setCustomText, onDocument, children }) {
  return (
    <div style={{ padding: "8px 10px", background: bg }}>
      {criteria.map(c => {
        const isDone = c.documented;
        const isOpen = openKey === c.key;

        return (
          <div key={c.key} style={{
            marginBottom: 7, border: `1px solid ${isDone ? "#d1fae5" : "#fde68a"}`,
            background: isDone ? "#fff" : "#fffbeb", borderRadius: 3, overflow: "hidden",
          }}>
            {/* Header row */}
            <div style={{ padding: "5px 8px", display: "flex", gap: 7, alignItems: "flex-start" }}>
              <span style={{
                width: 16, height: 16, borderRadius: "50%", flexShrink: 0, marginTop: 1,
                background: isDone ? "#059669" : "#f59e0b",
                color: "#fff", fontSize: 8, fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {isDone ? "✓" : "!"}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: isDone ? "#1a1a1a" : "#92400e" }}>{c.text}</div>
                {isDone && c.docText && (
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", fontStyle: "italic", marginTop: 2 }}>✓ "{c.docText}"</div>
                )}
                {!isDone && (
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#b45309", marginTop: 2 }}>not yet documented</div>
                )}
              </div>
              {!isDone && (
                <button onClick={() => setOpenKey(isOpen ? null : c.key)} style={{
                  flexShrink: 0, padding: "2px 8px", background: isOpen ? "#fef3c7" : "#f59e0b",
                  color: isOpen ? "#92400e" : "#fff", border: "1px solid #f59e0b",
                  fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2,
                }}>{isOpen ? "Close" : "Document"}</button>
              )}
            </div>

            {/* Source chips — for met criteria */}
            {isDone && c.sources.length > 0 && (
              <div style={{ padding: "0 8px 6px 31px", display: "flex", flexWrap: "wrap", gap: 4 }}>
                {c.sources.map((s, si) => (
                  <div key={si} style={{ display: "inline-flex", gap: 4, background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 2, padding: "2px 6px" }}>
                    <span style={{ fontSize: 7.5, fontWeight: 700, color: s.color, whiteSpace: "nowrap" }}>{s.label}</span>
                    {s.detail && <span style={{ fontSize: 7.5, color: "#555", fontStyle: "italic" }}>{s.detail}</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Missing criterion — expanded doc panel */}
            {!isDone && isOpen && (
              <div style={{ padding: "8px 10px 10px 10px", borderTop: "1px solid #fde68a", background: "#fffef0" }}>
                {/* What chart data supports */}
                <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555", marginBottom: 7, lineHeight: 1.5 }}>
                  <span style={{ fontWeight: 600, color: "#003366" }}>Chart supports documenting this: </span>{c.chartSupports}
                </div>

                {/* Quick options */}
                <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#888", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.3 }}>Quick add</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 9 }}>
                  {c.docOptions.map((opt, oi) => (
                    <button key={oi} onClick={() => onDocument(c.key, opt.text)} style={{
                      width: "100%", padding: "6px 8px", textAlign: "left",
                      background: oi === 0 ? "linear-gradient(180deg,#059669,#047857)" : "#fff",
                      color: oi === 0 ? "#fff" : "#1e40af",
                      border: oi === 0 ? "none" : "1px solid #93c5fd",
                      fontFamily: "Tahoma", fontSize: 8.5, cursor: "pointer", borderRadius: 2, lineHeight: 1.4,
                    }}>{opt.label}</button>
                  ))}
                </div>

                {/* Write your own */}
                <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#888", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.3 }}>Or write your own</div>
                <textarea
                  value={customText}
                  onChange={e => setCustomText(e.target.value)}
                  placeholder="Type your own wording for this criterion..."
                  style={{ width: "100%", height: 56, fontFamily: "Tahoma", fontSize: 9, padding: "5px 6px", border: "1px solid #fde68a", resize: "vertical", boxSizing: "border-box", color: "#222", background: "#fff", lineHeight: 1.5 }}
                />
                <div style={{ display: "flex", gap: 5, marginTop: 5 }}>
                  <button onClick={() => onDocument(c.key, customText.trim())} disabled={customText.trim().length < 5} style={{
                    padding: "5px 12px", background: customText.trim().length >= 5 ? "linear-gradient(180deg,#059669,#047857)" : "#e5e7eb",
                    color: customText.trim().length >= 5 ? "#fff" : "#9ca3af",
                    border: "none", fontFamily: "Tahoma", fontSize: 9, cursor: customText.trim().length >= 5 ? "pointer" : "default", borderRadius: 2,
                  }}>Add to note</button>
                  <button onClick={() => { setOpenKey(null); setCustomText(''); }} style={{
                    padding: "5px 10px", background: "#fff", color: "#6b7280",
                    border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2,
                  }}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {children}
    </div>
  );
}

// ─── CDI Option Card — zero-friction: AI pre-generates, Gemini handles modify ─
function CDIOptionCard({ card, idx, answered, onAnswer }) {
  const [generating,   setGenerating]   = useState(true);
  const [noteText,     setNoteText]     = useState('');
  const [modifyMode,   setModifyMode]   = useState(null);  // null | 'choose' | 'speak' | 'type'
  const [modifyText,   setModifyText]   = useState('');
  const [dictating,    setDictating]    = useState(false);
  const [dictDone,     setDictDone]     = useState(false);
  const [reformatting, setReformatting] = useState(false);

  const codes = ["R65.21", "N17.9", "G93.41"];
  const code  = codes[idx];

  // ── Auto-generate on mount via OpenAI ──
  useEffect(() => { autoGenerate(); }, []);

  const autoGenerate = async () => {
    setGenerating(true);
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are a clinical documentation specialist embedded in an EHR.\nPatient context:\n${PATIENT_CONTEXT}\n\nGenerate a single concise paragraph for the Assessment & Plan section. Include the relevant ICD-10 code. 2-3 sentences maximum. No bullet points.` },
              { role: 'user', content: `Clinical signal: ${card.evidence}\nContext: ${card.gap}\nGenerate the A&P documentation for this finding.` },
            ],
            temperature: 0.2, max_tokens: 120,
          }),
        });
        const data = await res.json();
        setNoteText(data.choices[0].message.content.trim());
      } catch { setNoteText(card.noteLines[0]); }
    } else {
      await new Promise(r => setTimeout(r, 700));
      setNoteText(card.noteLines[0]);
    }
    setGenerating(false);
  };

  // ── Reformat via Gemini Flash (ambient modify) ──
  const reformatWithGemini = async (input) => {
    setReformatting(true);
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const prompt = `You are a clinical documentation assistant in an EHR.

Current note text: "${noteText}"
Physician's modification (spoken or typed): "${input}"
Clinical context: ${card.evidence}

Update the note text to reflect the physician's input. Keep it as a single clinical paragraph, 2-3 sentences, include the ICD-10 code where indicated. No bullet points.`;

    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json();
        setNoteText(data.candidates[0].content.parts[0].text.trim());
      } catch { setNoteText(input); }
    } else {
      await new Promise(r => setTimeout(r, 600));
      setNoteText(`${input} — (${code})`);
    }
    setReformatting(false);
    setModifyMode(null);
    setDictDone(false);
    setModifyText('');
  };

  // ── Simulated ambient dictation ──
  const startDictate = () => {
    setDictating(true); setDictDone(false);
    const examples = [
      "confirmed septic shock, vasopressor dependent, lactate still elevated, meeting sepsis-3 criteria",
      "aki stage two confirmed, prerenal from the sepsis, creatinine has doubled, closely monitoring",
      "fits metabolic encephalopathy, gcs 13, ct came back negative, no sedatives on board",
    ];
    setTimeout(() => {
      setDictating(false); setDictDone(true);
      setModifyText(examples[idx] || examples[0]);
    }, 2200);
  };

  const confirmAdd = () => {
    const textWithCode = noteText.includes(code) ? noteText : `${code} — ${noteText}`;
    onAnswer(textWithCode);
  };

  // ── Answered state ──
  if (answered) {
    const isAdded    = answered.includes(code);
    const isDeclined = !isAdded;
    return (
      <div style={{ padding: "8px 12px", marginBottom: 8, background: isAdded ? "#f0fdf4" : "#f9fafb", border: `1px solid ${isAdded ? "#6ee7b7" : "#e5e7eb"}`, borderRadius: 3 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14 }}>{isAdded ? "✓" : "–"}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: isAdded ? "#065f46" : "#9ca3af" }}>{card.add}</div>
            {isAdded && <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#065f46", lineHeight: 1.6, marginTop: 2 }}>{answered.replace(/^[A-Z0-9.]+\s—\s/, '')}</div>}
          </div>
          <span style={{ fontFamily: "Tahoma", fontSize: 8, color: isAdded ? "#059669" : "#9ca3af", fontWeight: 700 }}>{isAdded ? "In note" : "Skipped"}</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #e2e8f0", background: "#fff", marginBottom: 10, borderRadius: 4, overflow: "hidden" }}>

      {/* Signal header */}
      <div style={{ padding: "8px 12px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontWeight: 700, marginBottom: 3 }}>📡 {card.evidence}</div>
        <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#374151", lineHeight: 1.55 }}>{card.gap}</div>
      </div>

      <div style={{ padding: "10px 12px" }}>

        {/* ── Generating / Reformatting state ── */}
        {(generating || reformatting) && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: reformatting ? "#0ea5e9" : "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
            <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: reformatting ? "#0ea5e9" : "#5b21b6" }}>
              {reformatting ? "Updating note…" : "Preparing note text…"}
            </span>
            {reformatting && <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#94a3b8" }}></span>}
          </div>
        )}

        {/* ── Main interaction (not generating/reformatting) ── */}
        {!generating && !reformatting && (
          <>
            {/* Editable AI note text */}
            <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#059669", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.3 }}>
              ✨ Ready to add — edit if needed:
            </div>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              style={{ width: "100%", height: 72, fontFamily: "Tahoma", fontSize: 10, padding: "7px 9px", border: "1px solid #c4b5fd", background: "#faf5ff", resize: "vertical", boxSizing: "border-box", color: "#1e1b4b", lineHeight: 1.65, marginBottom: 8 }}
            />

            {/* ── Modify panel (shown when physician taps Modify) ── */}
            {modifyMode && modifyMode !== null && (
              <div style={{ marginBottom: 9, border: "1px solid #7dd3fc", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ padding: "5px 10px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#fff", fontWeight: 600 }}>Docstribe</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.75)" }}>— will update your note</span>
                  <button onClick={() => { setModifyMode(null); setDictDone(false); setDictating(false); setModifyText(''); }} style={{ marginLeft: "auto", padding: "1px 7px", background: "rgba(255,255,255,0.15)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>✕</button>
                </div>

                <div style={{ padding: "8px 10px", background: "#f0f9ff" }}>

                  {/* Choose mode */}
                  {modifyMode === 'choose' && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => { setModifyMode('speak'); startDictate(); }} style={{
                        flex: 1, padding: "10px 0", background: "linear-gradient(135deg,#6d28d9,#4c1d95)",
                        color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10,
                        fontWeight: 600, cursor: "pointer", borderRadius: 3,
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      }}>🎤 Speak your change</button>
                      <button onClick={() => setModifyMode('type')} style={{
                        flex: 1, padding: "10px 0", background: "#fff", color: "#0284c7",
                        border: "1px solid #7dd3fc", fontFamily: "Tahoma", fontSize: 10,
                        fontWeight: 600, cursor: "pointer", borderRadius: 3,
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      }}>✏ Type your change</button>
                    </div>
                  )}

                  {/* Speak mode */}
                  {modifyMode === 'speak' && (
                    <div>
                      {dictating && (
                        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
                          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#cc0000", animation: "pulse 0.6s infinite", display: "inline-block" }} />
                          <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#cc0000", fontWeight: 600 }}>Listening…</span>
                          <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>Ambient capture active</span>
                        </div>
                      )}
                      {dictDone && (
                        <>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#0284c7", fontWeight: 600, marginBottom: 4 }}>Transcribed — edit if needed:</div>
                          <textarea value={modifyText} onChange={e => setModifyText(e.target.value)}
                            style={{ width: "100%", height: 52, fontFamily: "Tahoma", fontSize: 9.5, padding: "5px 7px", border: "1px solid #7dd3fc", resize: "none", boxSizing: "border-box", color: "#222", background: "#fff", marginBottom: 7 }} />
                          <div style={{ display: "flex", gap: 5 }}>
                            <button onClick={() => reformatWithGemini(modifyText)} disabled={modifyText.trim().length < 4} style={{ padding: "6px 14px", background: "linear-gradient(135deg,#0ea5e9,#0284c7)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2, fontWeight: 600 }}>Update</button>
                            <button onClick={() => { setDictDone(false); setModifyText(''); startDictate(); }} style={{ padding: "6px 10px", background: "#fff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Re-record</button>
                            <button onClick={() => setModifyMode('choose')} style={{ padding: "6px 10px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Back</button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Type mode */}
                  {modifyMode === 'type' && (
                    <div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#0284c7", fontWeight: 600, marginBottom: 4 }}>Describe your change:</div>
                      <textarea
                        autoFocus
                        value={modifyText}
                        onChange={e => setModifyText(e.target.value)}
                        placeholder="e.g. patient improving, vasopressor weaning, still monitoring…"
                        style={{ width: "100%", height: 56, fontFamily: "Tahoma", fontSize: 9.5, padding: "5px 7px", border: "1px solid #7dd3fc", resize: "vertical", boxSizing: "border-box", color: "#222", background: "#fff", lineHeight: 1.5, marginBottom: 7 }}
                      />
                      <div style={{ display: "flex", gap: 5 }}>
                        <button onClick={() => reformatWithGemini(modifyText)} disabled={modifyText.trim().length < 4} style={{
                          padding: "6px 14px",
                          background: modifyText.trim().length >= 4 ? "linear-gradient(135deg,#0ea5e9,#0284c7)" : "#e5e7eb",
                          color: modifyText.trim().length >= 4 ? "#fff" : "#9ca3af",
                          border: "none", fontFamily: "Tahoma", fontSize: 9.5,
                          cursor: modifyText.trim().length >= 4 ? "pointer" : "default", borderRadius: 2, fontWeight: 600,
                        }}>Update</button>
                        <button onClick={() => setModifyMode('choose')} style={{ padding: "6px 10px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Back</button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* ── Primary action row ── */}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={confirmAdd} style={{
                flex: 1, padding: "9px 0",
                background: "linear-gradient(180deg,#059669,#047857)",
                color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 11,
                fontWeight: 700, cursor: "pointer", borderRadius: 3,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>✓ Add to note</button>
              {!modifyMode && (
                <button onClick={() => setModifyMode('choose')} style={{
                  padding: "9px 14px", background: "#f0f9ff", color: "#0284c7",
                  border: "1px solid #7dd3fc", fontFamily: "Tahoma", fontSize: 10,
                  fontWeight: 600, cursor: "pointer", borderRadius: 3,
                  display: "flex", alignItems: "center", gap: 5,
                }}>✏/🎤 Modify</button>
              )}
              <button onClick={() => onAnswer("not applicable")} style={{
                padding: "9px 12px", background: "#fff", color: "#9ca3af",
                border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 10,
                cursor: "pointer", borderRadius: 3,
              }}>Skip</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Order Intelligence Panel — AI suggests clinical orders, physician chats + orders ────
function OrderIntelligencePanel({ answers, suspectedCodes = [], onAddendum }) {
  const [loading,       setLoading]      = useState(true);
  const [orders,        setOrders]       = useState([]);
  const [chatKey,       setChatKey]      = useState(null);
  const [chatLog,       setChatLog]      = useState({});
  const [freeText,      setFreeText]     = useState('');
  const [freeTextMode,  setFreeTextMode] = useState(false);
  const [freeOrdered,   setFreeOrdered]  = useState([]);
  const [chatInput,     setChatInput]    = useState('');
  const [chatLoading,   setChatLoading]  = useState(false);
  const [ordered,       setOrdered]      = useState({});
  const [dictating,     setDictating]    = useState(false);

  useEffect(() => { generateOrders(); }, [JSON.stringify(suspectedCodes)]);

  const generateOrders = async () => {
    setLoading(true);
    const apiKey    = import.meta.env.VITE_OPENAI_API_KEY;
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // Build context: suspected diagnoses drive the order suggestions
    const suspectList = suspectedCodes.length > 0
      ? suspectedCodes.map(s => `${s.desc} (${s.code}) — ${s.evidence} — confirm order: ${s.confirmOrder}`).join('\n')
      : 'No specific suspected codes yet.';

    const patientCtx = `Septic Shock (R65.21), AKI Stage II (N17.9). On Norepinephrine, Pip/Tazo IV. Day 0 admission.`;

    // Step 1 — Gemini grounds orders in clinical guidelines for these specific suspects
    let guidelineContext = '';
    if (geminiKey && suspectedCodes.length > 0) {
      try {
        const suspects = suspectedCodes.map(s => s.desc).join(', ');
        const gr = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text:
              `Clinical guidelines: what are the recommended next diagnostic steps to confirm or rule out ${suspects} in a patient with septic shock and AKI? Include specific lab, imaging, and clinical orders per IDSA/ATS/KDIGO guidelines.`
            }] }], tools: [{ google_search: {} }] })
          }
        );
        const gd = await gr.json();
        guidelineContext = gd.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch {}
    }

    // Step 2 — OpenAI structures targeted orders
    if (apiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are Docstribe, a clinical intelligence system.

Generate two groups of orders:

GROUP 1 — "Investigations for suspects": Labs or imaging specifically to confirm or rule out the suspected diagnoses. These are diagnostic.

GROUP 2 — "Next best actions": Immediate clinical actions the physician should take right now based on clinical guidelines for this patient's active diagnoses. These are therapeutic/management.

Suspected diagnoses:
${suspectList || 'None identified yet — use active diagnoses.'}

Patient: ${patientCtx}
Guideline context: ${guidelineContext || 'Use standard sepsis/AKI/KDIGO/Sepsis-3 guidelines.'}

Return ONLY JSON — 2-3 orders per group, no generic suggestions:
{"orders":[
  {"id":"1","group":"investigations","category":"Lab","title":"...","rationale":"...","impact":"...","noteText":"Plan: ..."},
  {"id":"2","group":"investigations","category":"Imaging","title":"...","rationale":"...","impact":"...","noteText":"Plan: ..."},
  {"id":"3","group":"actions","category":"Medication","title":"...","rationale":"...","impact":"...","noteText":"Plan: ..."},
  {"id":"4","group":"actions","category":"Monitoring","title":"...","rationale":"...","impact":"...","noteText":"Plan: ..."}
]}` },
              { role: 'user', content: 'Generate grouped orders.' },
            ],
            temperature: 0.2, max_tokens: 500,
            response_format: { type: "json_object" },
          }),
        });
        const data = await res.json();
        setOrders(JSON.parse(data.choices[0].message.content).orders || FALLBACK_ORDERS);
      } catch { setOrders(FALLBACK_ORDERS); }
    } else {
      await new Promise(r => setTimeout(r, 800));
      setOrders(FALLBACK_ORDERS);
    }
    setLoading(false);
  };

  const sendChat = async (orderId, question) => {
    if (!question.trim()) return;
    const log = chatLog[orderId] || [];
    const order = orders.find(o => o.id === orderId);
    setChatLog(prev => ({ ...prev, [orderId]: [...log, { role: 'physician', text: question }] }));
    setChatInput('');
    setChatLoading(true);
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are Docstribe, a clinical AI assistant. Order under discussion: "${order?.title}". Patient: Septic Shock, AKI II, Encephalopathy, on vasopressors. Answer concisely and clinically. 2-3 sentences max.` },
              ...log.map(m => ({ role: m.role === 'physician' ? 'user' : 'assistant', content: m.text })),
              { role: 'user', content: question },
            ],
            temperature: 0.3, max_tokens: 150,
          }),
        });
        const data = await res.json();
        setChatLog(prev => ({ ...prev, [orderId]: [...(prev[orderId]||[]), { role: 'docstribe', text: data.choices[0].message.content.trim() }] }));
      } catch {
        setChatLog(prev => ({ ...prev, [orderId]: [...(prev[orderId]||[]), { role: 'docstribe', text: "Unable to respond right now. Please try again." }] }));
      }
    } else {
      await new Promise(r => setTimeout(r, 700));
      setChatLog(prev => ({ ...prev, [orderId]: [...(prev[orderId]||[]), { role: 'docstribe', text: `Regarding ${order?.title}: ${order?.rationale}. Consider the patient's current AKI and vasopressor requirement when deciding.` }] }));
    }
    setChatLoading(false);
  };

  const startDictate = (orderId) => {
    setDictating(true);
    setTimeout(() => {
      setDictating(false);
      setChatInput("what are the alternatives given the patient has stage two aki?");
    }, 2000);
  };

  const placeOrder = (order) => {
    setOrdered(prev => ({ ...prev, [order.id]: true }));
    onAddendum && onAddendum(order.noteText);
  };

  const catColors = {
    Labs:     { bg: "#ecfeff", border: "#67e8f9", text: "#0e7490" },
    Imaging:  { bg: "#eff6ff", border: "#93c5fd", text: "#1e40af" },
    Consult:  { bg: "#f5f3ff", border: "#a78bfa", text: "#5b21b6" },
    Meds:     { bg: "#f0fdf4", border: "#6ee7b7", text: "#065f46" },
    Monitoring:{ bg: "#fff7ed", border: "#fdba74", text: "#c2410c" },
    default:  { bg: "#f8fafc", border: "#e2e8f0", text: "#475569" },
  };

  return (
    <div style={{ marginTop: 14, border: "1px solid #e2e8f0", borderRadius: 3, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "6px 10px", background: "linear-gradient(135deg,#1e293b,#334155)", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 12 }}>💡</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#fff" }}>Suggested Clinical Actions</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.5)", marginLeft: 2 }}>Docstribe Intelligence · discuss or order</span>
      </div>

      <div style={{ padding: "8px 10px", background: "#f8fafc" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 0" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed" }}>Analysing patient context…</span>
          </div>
        ) : (
          <div>
            {/* Group 1: Investigations for suspects */}
            {orders.filter(o => o.group === 'investigations' || !o.group).length > 0 && (
              <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#0e7490", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 5 }}>
                🔬 Investigations for suspects
              </div>
            )}
            {orders.filter(o => o.group === 'investigations' || (!o.group && ['Labs','Lab','Imaging','Culture'].includes(o.category))).map(order => {
              const col = catColors[order.category] || catColors.default;
              const isOrdered = ordered[order.id];
              const isOpen = chatKey === order.id;
              const log = chatLog[order.id] || [];

              return (
                <div key={order.id} style={{ border: `1px solid ${isOrdered ? "#6ee7b7" : col.border}`, borderRadius: 3, marginBottom: 7, overflow: "hidden", background: isOrdered ? "#f0fdf4" : "#fff" }}>
                  {/* Order row */}
                  <div style={{ padding: "6px 9px", display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: col.text, background: col.bg, border: `1px solid ${col.border}`, padding: "1px 6px", borderRadius: 10, whiteSpace: "nowrap" }}>{order.category}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: isOrdered ? "#065f46" : "#1a1a1a" }}>{order.title}</div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#64748b", lineHeight: 1.4 }}>{order.rationale}</div>
                    </div>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7.5, background: "#f0fdf4", color: "#059669", border: "1px solid #86efac", padding: "1px 6px", borderRadius: 10, whiteSpace: "nowrap" }}>{order.impact}</span>
                  </div>

                  {/* Actions */}
                  {!isOrdered ? (
                    <div style={{ padding: "0 9px 7px 9px", display: "flex", gap: 6 }}>
                      <button onClick={() => placeOrder(order)} style={{
                        padding: "5px 12px", background: "linear-gradient(180deg,#059669,#047857)",
                        color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9.5,
                        fontWeight: 700, cursor: "pointer", borderRadius: 2,
                      }}>+ Add to plan</button>
                      <button onClick={() => { setChatKey(isOpen ? null : order.id); setChatInput(''); }} style={{
                        padding: "5px 10px", background: isOpen ? "#ede9fe" : "#f5f3ff",
                        color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma",
                        fontSize: 9.5, fontWeight: 600, cursor: "pointer", borderRadius: 2,
                      }}>💬 {isOpen ? "Close" : "Discuss"}</button>
                    </div>
                  ) : (
                    <div style={{ padding: "0 9px 6px 9px" }}>
                      <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#059669", fontWeight: 600 }}>✓ Added to plan · reflected in note</span>
                    </div>
                  )}

                  {/* Chat panel */}
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #e9d5ff", background: "#faf5ff", padding: "8px 9px" }}>
                      {/* Chat log */}
                      {log.length > 0 && (
                        <div style={{ marginBottom: 7, maxHeight: 120, overflowY: "auto" }}>
                          {log.map((m, i) => (
                            <div key={i} style={{ marginBottom: 5 }}>
                              <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: m.role === 'physician' ? "#1e40af" : "#5b21b6", fontWeight: 700, marginBottom: 1 }}>
                                {m.role === 'physician' ? "You" : "Docstribe"}
                              </div>
                              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#374151", lineHeight: 1.55, padding: "4px 7px", background: m.role === 'physician' ? "#eff6ff" : "#f5f3ff", borderRadius: 2, border: `1px solid ${m.role === 'physician' ? "#93c5fd" : "#c4b5fd"}` }}>
                                {m.text}
                              </div>
                            </div>
                          ))}
                          {chatLoading && (
                            <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 7px" }}>
                              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#7c3aed", animation: "pulse 0.8s infinite", display: "inline-block" }} />
                              <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed" }}>Thinking…</span>
                            </div>
                          )}
                        </div>
                      )}
                      {/* Input */}
                      <div style={{ display: "flex", gap: 5 }}>
                        <input
                          value={chatInput}
                          onChange={e => setChatInput(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') sendChat(order.id, chatInput); }}
                          placeholder="Ask about this order, alternatives, contraindications…"
                          style={{ flex: 1, padding: "5px 8px", fontFamily: "Tahoma", fontSize: 9.5, border: "1px solid #c4b5fd", borderRadius: 2, color: "#222", background: "#fff" }}
                        />
                        <button onClick={() => sendChat(order.id, chatInput)} disabled={!chatInput.trim() || chatLoading} style={{ padding: "5px 10px", background: "#7c3aed", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Send</button>
                        <button onClick={() => { startDictate(order.id); }} style={{ padding: "5px 9px", background: "#f5f3ff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>{dictating ? "●" : "🎤"}</button>
                      </div>
                      {dictating && (
                        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#cc0000", animation: "pulse 0.6s infinite", display: "inline-block" }} />
                          <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#cc0000" }}>Listening…</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Group 2: Next best actions */}
            {orders.filter(o => o.group === 'actions' || (!o.group && !['Labs','Lab','Imaging','Culture'].includes(o.category))).length > 0 && (
              <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#065f46", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4, marginTop: 12, marginBottom: 5 }}>
                ⚡ Next best actions
              </div>
            )}
            {orders.filter(o => o.group === 'actions' || (!o.group && !['Labs','Lab','Imaging','Culture'].includes(o.category))).map(order => {
              const col = catColors[order.category] || catColors.default;
              const isOrdered = ordered[order.id];
              const isOpen = chatKey === order.id;
              const log = chatLog[order.id] || [];
              return (
                <div key={order.id} style={{ border: `1px solid ${isOrdered ? "#6ee7b7" : col.border}`, borderRadius: 3, marginBottom: 7, overflow: "hidden", background: isOrdered ? "#f0fdf4" : "#fff" }}>
                  <div style={{ padding: "6px 9px", display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: col.text, background: col.bg, border: `1px solid ${col.border}`, padding: "1px 6px", borderRadius: 10, whiteSpace: "nowrap" }}>{order.category}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: isOrdered ? "#065f46" : "#1a1a1a" }}>{order.title}</div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#64748b", lineHeight: 1.4 }}>{order.rationale}</div>
                    </div>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7.5, background: "#f0fdf4", color: "#059669", border: "1px solid #86efac", padding: "1px 6px", borderRadius: 10, whiteSpace: "nowrap" }}>{order.impact}</span>
                  </div>
                  {!isOrdered ? (
                    <div style={{ padding: "0 9px 7px 9px", display: "flex", gap: 6 }}>
                      <button onClick={() => { setOrdered(prev => ({ ...prev, [order.id]: true })); onAddendum && onAddendum(order.noteText); }} style={{ padding: "5px 12px", background: "linear-gradient(180deg,#059669,#047857)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, cursor: "pointer", borderRadius: 2 }}>+ Add to plan</button>
                      <button onClick={() => { setChatKey(isOpen ? null : order.id); setChatInput(''); }} style={{ padding: "5px 10px", background: isOpen ? "#ede9fe" : "#f5f3ff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 600, cursor: "pointer", borderRadius: 2 }}>💬 {isOpen ? "Close" : "Discuss"}</button>
                    </div>
                  ) : (
                    <div style={{ padding: "0 9px 6px 9px" }}><span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#059669", fontWeight: 600 }}>✓ Added to plan</span></div>
                  )}
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #e9d5ff", background: "#faf5ff", padding: "8px 9px" }}>
                      {log.length > 0 && <div style={{ marginBottom: 7, maxHeight: 100, overflowY: "auto" }}>{log.map((m, i) => (<div key={i} style={{ marginBottom: 5 }}><div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: m.role === 'physician' ? "#1e40af" : "#5b21b6", fontWeight: 700, marginBottom: 1 }}>{m.role === 'physician' ? "You" : "Docstribe"}</div><div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#374151", lineHeight: 1.55, padding: "4px 7px", background: m.role === 'physician' ? "#eff6ff" : "#f5f3ff", borderRadius: 2, border: `1px solid ${m.role === 'physician' ? "#93c5fd" : "#c4b5fd"}` }}>{m.text}</div></div>))}{chatLoading && <div style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: "#7c3aed", animation: "pulse 0.8s infinite", display: "inline-block" }} /><span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed" }}>Thinking…</span></div>}</div>}
                      <div style={{ display: "flex", gap: 5 }}>
                        <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { const ask = async () => { if (!chatInput.trim()) return; const log2 = chatLog[order.id] || []; setChatLog(prev => ({ ...prev, [order.id]: [...log2, { role: 'physician', text: chatInput }] })); setChatInput(''); setChatLoading(true); const ak = import.meta.env.VITE_OPENAI_API_KEY; if (ak) { try { const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ak}` }, body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'system', content: `Clinical AI. Order: "${order.title}". Patient: Septic Shock, AKI II. 2-3 sentence answer.` }, ...log2.map(m => ({ role: m.role === 'physician' ? 'user' : 'assistant', content: m.text })), { role: 'user', content: chatInput }], temperature: 0.3, max_tokens: 150 }) }); const d = await r.json(); setChatLog(prev => ({ ...prev, [order.id]: [...(prev[order.id] || []), { role: 'docstribe', text: d.choices[0].message.content.trim() }] })); } catch { setChatLog(prev => ({ ...prev, [order.id]: [...(prev[order.id] || []), { role: 'docstribe', text: "Unable to respond." }] })); } } setChatLoading(false); }; ask(); }}} placeholder="Ask about this action…" style={{ flex: 1, padding: "5px 8px", fontFamily: "Tahoma", fontSize: 9.5, border: "1px solid #c4b5fd", borderRadius: 2, color: "#222", background: "#fff" }} />
                        <button onClick={() => { setChatKey(null); }} style={{ padding: "5px 8px", background: "#fff", color: "#9ca3af", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>✕</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* ── Free text order input ── */}
            <div style={{ marginTop: 10, borderTop: "1px solid #e2e8f0", paddingTop: 10 }}>
              {/* Previously written free orders */}
              {freeOrdered.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  {freeOrdered.map((o, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, padding: "5px 8px", background: "#f0fdf4", border: "1px solid #6ee7b7", borderRadius: 3, marginBottom: 4 }}>
                      <span style={{ color: "#059669", fontSize: 11, marginTop: 1 }}>✓</span>
                      <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#065f46", lineHeight: 1.5 }}>{o}</span>
                    </div>
                  ))}
                </div>
              )}

              {freeTextMode ? (
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ padding: "5px 10px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#374151", fontWeight: 600 }}>Write your own order or clinical note</span>
                    <button onClick={() => { setFreeTextMode(false); setFreeText(''); }} style={{ marginLeft: "auto", padding: "1px 7px", background: "transparent", border: "1px solid #e2e8f0", color: "#9ca3af", fontFamily: "Tahoma", fontSize: 8, cursor: "pointer", borderRadius: 2 }}>✕</button>
                  </div>
                  <div style={{ padding: "8px 10px", background: "#fff" }}>
                    <textarea
                      autoFocus
                      value={freeText}
                      onChange={e => setFreeText(e.target.value)}
                      placeholder="e.g. Start IV fluids at 125 mL/hr · Check urine output every 2h · Neurology consult for altered mental status · Hold Metoprolol given hemodynamics…"
                      style={{ width: "100%", height: 70, fontFamily: "Tahoma", fontSize: 9.5, padding: "6px 8px", border: "1px solid #e2e8f0", resize: "vertical", boxSizing: "border-box", color: "#222", lineHeight: 1.6 }}
                    />
                    <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                      <button
                        onClick={() => {
                          if (freeText.trim()) {
                            setFreeOrdered(prev => [...prev, freeText.trim()]);
                            onAddendum && onAddendum(freeText.trim());
                            setFreeText('');
                            setFreeTextMode(false);
                          }
                        }}
                        disabled={freeText.trim().length < 4}
                        style={{
                          padding: "6px 14px",
                          background: freeText.trim().length >= 4 ? "linear-gradient(180deg,#059669,#047857)" : "#e5e7eb",
                          color: freeText.trim().length >= 4 ? "#fff" : "#9ca3af",
                          border: "none", fontFamily: "Tahoma", fontSize: 10, fontWeight: 600,
                          cursor: freeText.trim().length >= 4 ? "pointer" : "default", borderRadius: 2,
                        }}
                      >Add to plan</button>
                      <button onClick={() => { setFreeTextMode(false); setFreeText(''); }} style={{ padding: "6px 10px", background: "#fff", color: "#6b7280", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 10, cursor: "pointer", borderRadius: 2 }}>Cancel</button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setFreeTextMode(true)}
                  style={{
                    width: "100%", padding: "7px 0",
                    background: "#fff", color: "#374151",
                    border: "1px dashed #d1d5db", fontFamily: "Tahoma", fontSize: 9.5,
                    cursor: "pointer", borderRadius: 3,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  }}
                >
                  ✏ Write your own order or clinical note
                </button>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

const FALLBACK_ORDERS = [
  // Investigations for suspects
  { id: "1", group: "investigations", category: "Imaging", title: "Repeat CXR + Sputum culture", rationale: "Bibasilar infiltrates on CT — confirm or rule out CAP as co-source", impact: "Confirms/excludes J18.9", noteText: "Plan: Repeat chest X-ray and sputum culture to evaluate bibasilar infiltrates for community-acquired pneumonia as possible dual sepsis source." },
  { id: "2", group: "investigations", category: "Lab",     title: "Vancomycin trough + renal panel", rationale: "Supratherapeutic trough 22.4 µg/mL with AKI — nephrotoxicity risk", impact: "Guides Vanco dosing, AKI monitoring", noteText: "Plan: Vancomycin trough level and BMP to assess nephrotoxicity risk given supratherapeutic levels in setting of AKI Stage II." },
  // Next best actions
  { id: "3", group: "actions", category: "Medication",  title: "De-escalate antibiotics to Meropenem", rationale: "ESBL+ E. coli — Pip/Tazo resistant, Meropenem sensitive per culture", impact: "Antimicrobial stewardship", noteText: "Plan: Antibiotic de-escalation from Pip/Tazo to Meropenem per urine culture sensitivities (ESBL+ E. coli). Discontinue Vancomycin if blood cultures remain negative." },
  { id: "4", group: "actions", category: "Monitoring",  title: "Vasopressor wean protocol", rationale: "MAP ≥65 sustained — Sepsis Surviving Campaign recommends gradual wean when haemodynamically stable", impact: "Guides ICU step-down", noteText: "Plan: Norepinephrine wean per vasopressor protocol — reduce by 0.02 mcg/kg/min q2h if MAP ≥65 sustained. Target vasopressor-free within 24h if stable." },
];

// ─── All CDI Suggestions Panel — batch-generates all at once, physician applies addenda ─
function AllCDISuggestionsPanel({ cards, addendumState, processingKeys = {}, onApplyAddendum }) {
  const [loading,      setLoading]    = useState(true);
  const [noteTexts,    setNoteTexts]  = useState({});
  const [currentIdx,   setCurrentIdx] = useState(0);    // one at a time
  const [modifying,    setModifying]  = useState(false); // expand edit area
  const [reformatting, setReformatting] = useState(false);
  const debounceRef = useRef(null);

  // Only show unanswered cards — answered cards are done
  const pendingCards = cards.filter(c => !addendumState[c.key]);

  // Current card is always the FIRST pending one (reset idx when needed)
  const currentCard = pendingCards[0] ?? null;

  // Absolute position in the original cards array — always 1, 2, or 3
  const currentPosition = currentCard ? cards.findIndex(c => c.key === currentCard.key) + 1 : cards.length;
  const answeredCount   = cards.filter(c => addendumState[c.key]).length;

  useEffect(() => { batchGenerate(); }, []);

  const batchGenerate = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    let result = {};
    if (apiKey) {
      try {
        const summaries = cards.map(c => `Key: ${c.key}\nSignal: ${c.evidence}\nContext: ${c.gap}`).join('\n\n');
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are Docstribe. Patient: ${PATIENT_CONTEXT}\n\nFor each CDI item, generate a concise A&P documentation sentence (1-2 sentences, include ICD-10 code, no bullets). Return ONLY JSON: {"suggestions":[{"key":"q1","text":"..."},{"key":"q2","text":"..."},{"key":"q3","text":"..."}]}` },
              { role: 'user', content: summaries },
            ],
            temperature: 0.15, max_tokens: 350,
            response_format: { type: "json_object" },
          }),
        });
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        (parsed.suggestions || []).forEach(s => { result[s.key] = s.text; });
      } catch {}
    }
    cards.forEach(c => {
      if (!result[c.key] || c.key === 'q1') result[c.key] = c.noteLines[0];
    });
    setNoteTexts(result);
    setLoading(false);
  };

  // When physician types in Modify — debounce update to note (no button click needed)
  const handleModifyChange = (key, val) => {
    setNoteTexts(prev => ({ ...prev, [key]: val }));
    // Note updates when physician commits (Yes/Done) — not while typing
  };

  const handleYes = async (card) => {
    const text = noteTexts[card.key] || card.noteLines[0];
    setModifying(false);
    await onApplyAddendum(card.key, text);
    // pendingCards[0] automatically advances because addendumState updates in parent
  };

  const handleModifyDone = async (card) => {
    const text = noteTexts[card.key] || card.noteLines[0];
    await onApplyAddendum(card.key, text);
    setModifying(false);
  };

  // If loading — show skeleton for current card only
  if (loading) return (
    <div>
      <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#888", marginBottom: 8 }}>Preparing documentation…</div>
      <div style={{ border: "1px solid #e5e7eb", borderRadius: 4, padding: "14px 14px", background: "#fff" }}>
        <div style={{ height: 10, background: "#f1f5f9", borderRadius: 2, marginBottom: 8, width: "70%" }} />
        <div style={{ height: 48, background: "#f8fafc", borderRadius: 2, marginBottom: 10 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, height: 36, background: "#f1f5f9", borderRadius: 3 }} />
          <div style={{ width: 80, height: 36, background: "#f1f5f9", borderRadius: 3 }} />
        </div>
      </div>
    </div>
  );

  // All answered
  if (!currentCard) return null;

  const isProcessing = processingKeys[currentCard.key];
  const noteText = noteTexts[currentCard.key] || currentCard.noteLines[0];

  return (
    <div>
      {/* Progress — simple, not obtrusive */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#94a3b8" }}>
          {currentPosition} of {cards.length}
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          {cards.map((c, i) => {
            const done = !!addendumState[c.key];
            const isCurrent = c.key === currentCard.key;
            return (
              <div key={c.key} style={{
                width: isCurrent ? 20 : 8, height: 4, borderRadius: 2,
                background: done ? "#059669" : isCurrent ? "#5b21b6" : "#e2e8f0",
                transition: "all 0.2s",
              }} />
            );
          })}
        </div>
      </div>

      {/* The single card */}
      <div style={{ border: "1px solid #e2e8f0", borderRadius: 4, background: "#fff", overflow: "hidden" }}>

        {/* Signal — what triggered this */}
        <div style={{ padding: "8px 12px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#7c3aed", fontWeight: 700 }}>
            📡 {currentCard.evidence}
          </div>
        </div>

        <div style={{ padding: "12px 14px" }}>
          {/* The question — one sentence, plain language */}
          <div style={{ fontFamily: "Tahoma", fontSize: 10.5, color: "#1a1a1a", lineHeight: 1.6, marginBottom: 12 }}>
            {currentCard.gap}
          </div>

          {/* LLM processing state */}
          {isProcessing && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#5b21b6" }}>Reading your response…</span>
            </div>
          )}

          {!isProcessing && (
            <>
              {/* The statement — what goes in the note */}
              {!modifying ? (
                <div style={{
                  padding: "10px 12px", background: "#f5f3ff",
                  border: "1px solid #c4b5fd", borderRadius: 3,
                  fontFamily: "Tahoma", fontSize: 10, color: "#1e1b4b",
                  lineHeight: 1.7, marginBottom: 14,
                }}>
                  {noteText}
                </div>
              ) : (
                /* Modify — editable, auto-updates note as physician types */
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#5b21b6", marginBottom: 4 }}>
                    Edit and the note updates as you type:
                  </div>
                  <textarea
                    autoFocus
                    value={noteText}
                    onChange={e => handleModifyChange(currentCard.key, e.target.value)}
                    style={{
                      width: "100%", height: 80, fontFamily: "Tahoma", fontSize: 10,
                      padding: "8px 10px", border: "1px solid #a78bfa",
                      background: "#faf5ff", resize: "vertical", boxSizing: "border-box",
                      color: "#1e1b4b", lineHeight: 1.7, borderRadius: 3,
                    }}
                  />
                </div>
              )}

              {/* Actions — Yes / Modify only */}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => modifying ? handleModifyDone(currentCard) : handleYes(currentCard)}
                  style={{
                    flex: 1, padding: "10px 0",
                    background: "linear-gradient(180deg,#059669,#047857)",
                    color: "#fff", border: "none", fontFamily: "Tahoma",
                    fontSize: 11, fontWeight: 700, cursor: "pointer", borderRadius: 3,
                  }}
                >
                  {modifying ? "Done" : "Yes, add to note"}
                </button>

                {!modifying && (
                  <button
                    onClick={() => setModifying(true)}
                    style={{
                      padding: "10px 16px", background: "#fff", color: "#374151",
                      border: "1px solid #e2e8f0", fontFamily: "Tahoma",
                      fontSize: 11, cursor: "pointer", borderRadius: 3,
                    }}
                  >
                    Modify
                  </button>
                )}

                {!modifying && (
                  <button
                    onClick={() => onApplyAddendum(currentCard.key, 'not applicable')}
                    style={{
                      padding: "10px 12px", background: "#fff", color: "#9ca3af",
                      border: "1px solid #f1f5f9", fontFamily: "Tahoma",
                      fontSize: 11, cursor: "pointer", borderRadius: 3,
                    }}
                  >
                    No
                  </button>
                )}

                {modifying && (
                  <button
                    onClick={() => setModifying(false)}
                    style={{
                      padding: "10px 12px", background: "#fff", color: "#9ca3af",
                      border: "1px solid #e2e8f0", fontFamily: "Tahoma",
                      fontSize: 11, cursor: "pointer", borderRadius: 3,
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── STEP 3: Convert to Inpatient ────────────────────────────────────────────
function ConvertToIPContent({ globalAnswers, setGlobalAnswers, ipConverted, setIpConverted, cdiAdjudications = {}, setCdiAdjudications }) {
  const [answers, setAnswers] = useState(globalAnswers || {});
  // converted lives at App level — survives sidebar navigation and component remounts
  const converted    = ipConverted    ?? false;
  const setConverted = setIpConverted ?? (() => {});
  const [attestSigned, setAttestSigned] = useState(false);
  const [criteriaTab, setCriteriaTab] = useState('tm');
  const [showCriteria, setShowCriteria] = useState(true);
  const [criteriaDocState, setCriteriaDocState] = useState({});
  const [openCriteriaKey, setOpenCriteriaKey] = useState(null);
  const [criteriaCustomText, setCriteriaCustomText] = useState('');
  // addendumState: { q1, q2, q3 } each null | { text, status: 'pending'|'approved' }
  const [addendumState, setAddendumState] = useState({ q1: null, q2: null, q3: null });
  const [processingKeys, setProcessingKeys] = useState({}); // { q1: true } while LLM is reading
  const [comprehensiveNote, setComprehensiveNote] = useState(null); // AI-generated full A&P
  const [noteGenerating, setNoteGenerating] = useState(false);
  const [orderPlanNotes, setOrderPlanNotes] = useState([]);

  // Real DRG from grouper API
  const [realDRG,      setRealDRG]      = useState(null);
  const [potentialDRG, setPotentialDRG] = useState(null);
  const [drgLoading,   setDrgLoading]   = useState(false);
  // Physician can override the principal diagnosis to see DRG shift
  const [principalOverride, setPrincipalOverride] = useState(null);

  const PRINCIPAL_OPTIONS = [
    { code: 'R65.21', label: 'Septic Shock',   sub: 'MDC-18 · vasopressor-dependent', color: '#7f1d1d', bg: '#fef2f2' },
    { code: 'R65.20', label: 'Severe Sepsis',  sub: 'MDC-18 · organ dysfunction',      color: '#92400e', bg: '#fff7ed' },
    { code: 'N17.9',  label: 'AKI Stage II',   sub: 'MDC-11 · renal failure cluster',  color: '#0e7490', bg: '#ecfeff' },
    { code: 'A41.9',  label: 'Sepsis NOS',     sub: 'MDC-18 · unspecified',            color: '#6b7280', bg: '#f8fafc' },
  ];

  // AI-generated ICD table when principal is overridden
  const [aiICDOverride, setAiICDOverride] = useState(null);
  const [icdGenerating, setIcdGenerating] = useState(false);

  // Suspected codes for Status Determination — extracted from physician note after conversion
  const [sdSuspectedCodes, setSdSuspectedCodes] = useState([]);
  const [sdSuspectedDRG,   setSdSuspectedDRG]   = useState(null);
  const [sdSuspectLoading, setSdSuspectLoading] = useState(false);

  // When principal changes — run through AI, then call DRG API with AI-derived codes
  useEffect(() => {
    if (!principalOverride) {
      setAiICDOverride(null);
      setDrgLoading(true);
      callDRGAPI(answers, null, cdiAdjudications).then(r => { setRealDRG(apiToDRGDisplay(r)); setDrgLoading(false); });
      return;
    }
    generateICDsForPrincipal(principalOverride);
  }, [answers, principalOverride, JSON.stringify(cdiAdjudications)]);

  const generateICDsForPrincipal = async (principal) => {
    setIcdGenerating(true);
    setDrgLoading(true);
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const opt = PRINCIPAL_OPTIONS.find(o => o.code === principal);

    // Step 1 — ground in clinical coding guidelines
    let groundedContext = '';
    if (geminiKey) {
      try {
        const gr = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text:
                `ICD-10 coding guidance: patient presenting with ${opt?.label} (${principal}) as principal diagnosis. Also has septic shock, AKI Stage II, metabolic encephalopathy, T2DM, CKD3. What is the correct ICD-10 code sequencing for MS-DRG grouping? Include CC/MCC classifications.`
              }] }],
              tools: [{ google_search: {} }],
            })
          }
        );
        const gd = await gr.json();
        groundedContext = gd.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch {}
    }

    // Step 2 — OpenAI structures the code list
    let newCodes = null;
    if (openaiKey) {
      try {
        const or = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are an ICD-10 coding specialist. Return ONLY valid JSON:\n{"codes":[{"code":"N17.9","desc":"Acute Kidney Injury Stage II","type":"Principal","ccMcc":"CC","source":"Principal diagnosis","documented":true},...]}\n\nPatient: ${PATIENT_CONTEXT.split('\n').slice(0,5).join(' ')}\n\nClinical coding reference:\n${groundedContext || 'Use standard ICD-10-CM MS-DRG guidelines.'}` },
              { role: 'user', content: `Principal diagnosis is ${principal} (${opt?.label}). Generate the complete, correctly-sequenced ICD-10 code list for this patient. Mark the principal as type "Principal", others as "Secondary". Include CC/MCC classification for each.` },
            ],
            temperature: 0.1, max_tokens: 500,
            response_format: { type: "json_object" },
          }),
        });
        const od = await or.json();
        newCodes = JSON.parse(od.choices[0].message.content).codes;
        setAiICDOverride(newCodes);
      } catch {
        setAiICDOverride(null);
      }
    }

    // Step 3 — call DRG API with AI-derived principal + secondaries
    if (newCodes) {
      const aiPrincipal = newCodes.find(c => c.type === 'Principal')?.code || principal;
      const aiSecondary = newCodes.filter(c => c.type !== 'Principal').map(c => c.code);
      try {
        const drgRes = await fetch(DRG_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            principal_diagnosis: stripDot(aiPrincipal),
            secondary_diagnoses: aiSecondary.map(c => ({ code: stripDot(c), poa: 'Y' })),
            procedures: [], age_years: 68, sex: 'M', discharge_status: '01',
          }),
        });
        if (drgRes.ok) setRealDRG(apiToDRGDisplay(await drgRes.json()));
      } catch { callDRGAPI(answers, principal, cdiAdjudications).then(r => setRealDRG(apiToDRGDisplay(r))); }
    } else {
      callDRGAPI(answers, principal, cdiAdjudications).then(r => setRealDRG(apiToDRGDisplay(r)));
    }

    setIcdGenerating(false);
    setDrgLoading(false);
  };

  // One-time call with ALL codes to compute the potential/ceiling DRG
  useEffect(() => {
    callDRGAPI({ q1: 'R65.21 confirmed', q2: 'N17.9 confirmed', q3: 'G93.41 confirmed', q5: 'E87.2 confirmed' })
      .then(r => setPotentialDRG(apiToDRGDisplay(r)));
  }, []);

  // When physician converts to inpatient — extract suspected codes from their note
  useEffect(() => {
    if (!converted) return;
    extractSDSuspectedCodes();
  }, [converted]);

  const extractSDSuspectedCodes = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    setSdSuspectLoading(true);

    // Build note context from what's currently written
    const noteLines = [
      "Physician note: Fever + hypotension, vasopressor initiated, UTI possible source.",
      "CT chest: bibasilar infiltrates noted.",
      "Vancomycin started — supratherapeutic risk given AKI.",
      "GCS 13 — altered mental status documented.",
      ...['q1', 'q2', 'q3']
        .map((key) => ({ key, text: addendumState[key]?.text || cdiAdjudications[key]?.text }))
        .filter((entry) => entry.text)
        .map((entry) => `Physician note (${entry.key}): ${entry.text}`),
    ].join(' ');

    // Codes NOT yet confirmed by physician (still in original/clarified state)
    const unconfirmedLabels = [
      !q1Yes && 'Septic Shock (R65.21) — signals present but not yet formally confirmed',
      !q2Yes && 'AKI Stage II (N17.9) — creatinine 2.8 from 1.4 but not yet staged',
      !q3Yes && 'Metabolic Encephalopathy (G93.41) — GCS 13 documented but not named',
    ].filter(Boolean).join('; ');

    const sdFallback = [
      !q1Yes && { code: "R6521", desc: "Septic Shock",                ccMcc: "MCC", evidence: "Lactate 4.2 · vasopressor initiated · qSOFA 3/3",        suspicion: "possible", confirmOrder: "Confirm Sepsis-3 criteria and document formally" },
      !q2Yes && { code: "N179",  desc: "Acute Kidney Injury Stage II", ccMcc: "CC",  evidence: "Cr 2.8 from 1.4 · KDIGO Stage II threshold met",         suspicion: "possible", confirmOrder: "Stage AKI explicitly in A&P" },
      !q3Yes && { code: "G9341", desc: "Metabolic Encephalopathy",     ccMcc: "MCC", evidence: "GCS 13 · CT head negative · no sedation on MAR",         suspicion: "possible", confirmOrder: "Name as Metabolic Encephalopathy in A&P" },
      { code: "J189",  desc: "Community-acquired Pneumonia",           ccMcc: "MCC", evidence: "Bibasilar infiltrates on CT · fever · productive cough", suspicion: "possible", confirmOrder: "Sputum culture · repeat CXR · confirm if dual source" },
    ].filter(Boolean);

    if (!apiKey) {
      setSdSuspectedCodes(sdFallback);
      // Calculate if-confirmed DRG
      const { principal, secondary } = answersToICDs(answers, cdiAdjudications);
      const suspectCodes = sdFallback.map(s => s.code);
      try {
        const r = await fetch(DRG_API_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ principal_diagnosis: stripDot(principal), secondary_diagnoses: [...secondary, ...suspectCodes].map(c => ({ code: stripDot(c), poa: 'Y' })), procedures: [], age_years: 68, sex: 'M', discharge_status: '01' }),
        });
        if (r.ok) setSdSuspectedDRG(apiToDRGDisplay(await r.json()));
      } catch {}
      setSdSuspectLoading(false);
      return;
    }

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: `You are a clinical coding specialist. Identify SUSPECTED (not yet formally documented) diagnoses from the physician's note and chart findings.

Patient context: ${PATIENT_CONTEXT}
Physician note context: ${noteLines}
Not yet confirmed: ${unconfirmedLabels || 'All major diagnoses confirmed.'}

Return ONLY JSON:
{"suspected":[
  {"code":"R6521","desc":"Septic Shock","ccMcc":"MCC","evidence":"specific chart evidence","suspicion":"possible","confirmOrder":"order to confirm"},
  ...
]}
Max 4 items. Only clinically justified suspicions. Dot-free ICD codes.` },
            { role: 'user', content: 'Extract suspected diagnoses.' },
          ],
          temperature: 0.15, max_tokens: 400,
          response_format: { type: "json_object" },
        }),
      });
      const data = await res.json();
      const suspects = JSON.parse(data.choices[0].message.content).suspected || sdFallback;
      setSdSuspectedCodes(suspects);

      // If-confirmed DRG
      const { principal, secondary } = answersToICDs(answers, cdiAdjudications);
      const suspectCodes = suspects.map(s => s.code);
      try {
        const r = await fetch(DRG_API_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ principal_diagnosis: stripDot(principal), secondary_diagnoses: [...secondary, ...suspectCodes].filter(Boolean).map(c => ({ code: stripDot(c), poa: 'Y' })), procedures: [], age_years: 68, sex: 'M', discharge_status: '01' }),
        });
        if (r.ok) setSdSuspectedDRG(apiToDRGDisplay(await r.json()));
      } catch {}
    } catch { setSdSuspectedCodes(sdFallback); }
    setSdSuspectLoading(false);
  };

  // Helper — use real API result, fall back to static deriveDRG
  const currentDRG = (ans) => realDRG || (() => {
    const d = deriveDRG(ans, cdiAdjudications);
    return { drg: d.drg, label: d.label, wt: d.wt, color: d.color, bg: d.bg, border: d.border };
  })();

  // LLM reads the full note + physician response and determines intent + correct documentation
  const applyAddendum = async (key, text) => {
    // Always clear aiICDOverride so the table reflects actual physician decisions, not a cached AI run
    setAiICDOverride(null);

    if (!text || text === 'not applicable') {
      const adjudication = buildFallbackAdjudication(key, text || 'not applicable');
      setAddendumState(prev => ({ ...prev, [key]: { text: adjudication.text, status: adjudication.status, icdStatus: adjudication.icdStatus } }));
      setCdiAdjudications && setCdiAdjudications(prev => ({ ...prev, [key]: adjudication }));
      recordAnswer(key, buildStoredAnswer(adjudication));
      return;
    }

    // Show per-card loading while LLM processes
    setProcessingKeys(prev => ({ ...prev, [key]: true }));

    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const adjudication = await adjudicateCdiInput({ apiKey, key, text });
    const storedAnswer = buildStoredAnswer(adjudication);
    recordAnswer(key, storedAnswer);
    setCdiAdjudications && setCdiAdjudications(prev => ({ ...prev, [key]: adjudication }));

    const newAddendumState = {
      ...addendumState,
      [key]: { text: adjudication.text, status: adjudication.status, icdStatus: adjudication.icdStatus },
    };
    setAddendumState(newAddendumState);
    setProcessingKeys(prev => ({ ...prev, [key]: false }));

    // Trigger AI ICD table + DRG recalc from physician's actual words
    const updatedAnswers = { ...answers, [key]: storedAnswer };
    const updatedAdjudications = { ...cdiAdjudications, [key]: adjudication };
    refreshICDAndDRG(updatedAnswers, updatedAdjudications);

    // Regenerate comprehensive note from all responses
    generateComprehensiveNote(newAddendumState, updatedAnswers);
  };
  const approveAddendum = (key, overrideText) => applyAddendum(key, overrideText || addendumState[key]?.text);

  const appendOrderPlanNote = (text) => {
    const normalized = answerText(text).trim();
    if (!normalized) return;
    setOrderPlanNotes((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
  };

  // After all CDI responses are in — generate comprehensive A&P using OpenAI
  const generateComprehensiveNote = async (latestAddendumState, latestAnswers) => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) return;

    setNoteGenerating(true);

    // Build a summary of each CDI item's physician response
    const responsesSummary = [
      { key: 'q1', label: 'Sepsis / Septic Shock', original: 'Fever + hypotension, unclear source, vasopressor initiated' },
      { key: 'q2', label: 'Renal Function',        original: 'Elevated creatinine Cr 2.8, likely prerenal' },
      { key: 'q3', label: 'Mental Status',          original: 'Altered mental status, GCS 13, CT head ordered' },
    ].map(item => {
      const ad = latestAddendumState[item.key];
      const status = ad?.status || 'original';
      return `${item.label}: [${status.toUpperCase()}] ${ad?.text || item.original}`;
    }).join('\n');

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: `You are writing a concise inpatient A&P note. Clinical shorthand, not paragraphs.

Patient: ${PATIENT_CONTEXT.split('\n').slice(0,4).join(' ')}

Rules:
- CONFIRMED diagnosis: "1. SEPTIC SHOCK (R65.21) — vasopressor-dependent. Norepi 0.08 → MAP goal ≥65. SEP-1 complete."
- CLARIFIED/UNCERTAIN: "2. ? AKI Stage II — Cr 2.8 from 1.4, monitoring. Not yet formally staged."
- DECLINED: keep as symptom ("3. Elevated Cr — likely prerenal, monitoring.")
- Comorbidities: 1 line each, no explanation
- MAX 1 line per plan bullet. Use → for plans.
- Aim for how a busy attending actually writes, not a medical student.
- No headers, no paragraphs, no "The patient presents with..."`,
            },
            {
              role: 'user',
              content: `Physician CDI responses:\n${responsesSummary}\n\nWrite the A&P. Be brief.`,
            },
          ],
          temperature: 0.15,
          max_tokens: 300,
        }),
      });
      const data = await res.json();
      setComprehensiveNote(data.choices[0].message.content.trim());
    } catch {
      setComprehensiveNote(null);
    }
    setNoteGenerating(false);
  };

  // AI reads ALL CDI responses as clinical signals → structures ICD-10 table with confirmed/suspected/declined
  const refreshICDAndDRG = async (currentAnswers, currentAdjudications = cdiAdjudications) => {
    const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // Build each CDI response with its context — not just concatenated text
    const cdiResponseMap = {
      q1: { context: QUERY_CONFIG.q1.context, response: answerText(currentAnswers.q1) },
      q2: { context: QUERY_CONFIG.q2.context, response: answerText(currentAnswers.q2) },
      q3: { context: QUERY_CONFIG.q3.context, response: answerText(currentAnswers.q3) },
      q4: { context: QUERY_CONFIG.q4.context, response: answerText(currentAnswers.q4) },
      q5: { context: QUERY_CONFIG.q5.context, response: answerText(currentAnswers.q5) },
    };

    const answeredEntries = Object.entries(cdiResponseMap)
      .filter(([, value]) => value.response && !value.response.startsWith('DECLINED'));
    const answeredResponses = answeredEntries
      .map(([key, value]) => `${key.toUpperCase()}: [${value.context}] → Physician said: "${value.response}"`)
      .join('\n');

    if (!answeredResponses || (!openaiKey && !geminiKey)) return;

    setIcdGenerating(true);
    setDrgLoading(true);

    // Step 1 — OpenAI structures the physician's language into explicit clinical signals
    let structuredSignals = answeredEntries.map(([key, value]) => {
      const adjudication = currentAdjudications[key];
      return {
        key,
        context: value.context,
        response: value.response,
        intent: adjudication?.intent || getClinicalSignalStatus(value.response, QUERY_CODE_MAP[key] || []),
        expectedCodes: QUERY_CODE_MAP[key] || [],
        evidence: adjudication?.text || stripAnswerPrefix(value.response),
        downstreamCodes: (adjudication?.codes || []).map((code) => ({ code: code.code, status: code.status })),
      };
    });

    if (openaiKey) {
      try {
        const signalRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are a clinical signal extraction engine for ICD-10 coding.

Read each CDI response and return structured clinical signals before any coding is attempted.

Rules:
- If a response starts with "CLARIFICATION", intent MUST be "suspected".
- If a response starts with "DECLINED", intent MUST be "declined".
- Keep the physician wording grounded. Do not invent new diagnoses.
- expectedCodes are hints from the CDI query, not automatic confirmations.

Return ONLY JSON:
{"signals":[
  {"key":"q1","intent":"confirmed|suspected|declined","diagnosis":"Septic Shock","expectedCodes":["R65.21"],"evidence":"short evidence summary","response":"original physician response"}
]}` },
              { role: 'user', content: `CDI responses to structure:\n${answeredResponses}` },
            ],
            temperature: 0.05,
            max_tokens: 500,
            response_format: { type: "json_object" },
          }),
        });
        const signalData = await signalRes.json();
        const parsedSignals = JSON.parse(signalData.choices[0].message.content).signals;
        if (Array.isArray(parsedSignals) && parsedSignals.length > 0) {
          structuredSignals = parsedSignals.map((signal) => ({
            ...signal,
            intent: currentAdjudications[signal.key]?.intent
              || (signal.intent ? resolveIntentToken(signal.intent) : null)
              || getClinicalSignalStatus(signal.response || cdiResponseMap[signal.key]?.response || '', signal.expectedCodes || QUERY_CODE_MAP[signal.key] || []),
            expectedCodes: signal.expectedCodes || QUERY_CODE_MAP[signal.key] || [],
            response: signal.response || cdiResponseMap[signal.key]?.response || '',
            evidence: signal.evidence || currentAdjudications[signal.key]?.text || stripAnswerPrefix(signal.response || cdiResponseMap[signal.key]?.response || ''),
            downstreamCodes: currentAdjudications[signal.key]?.codes?.map((code) => ({ code: code.code, status: code.status })) || [],
          }));
        }
      } catch {}
    }

    const signalSummary = structuredSignals
      .map((signal) => `${signal.key.toUpperCase()}: intent=${signal.intent}; expected=${(signal.expectedCodes || []).join(', ') || 'none'}; evidence=${signal.evidence || stripAnswerPrefix(signal.response)}`)
      .join('\n');

    // Step 2 — Gemini grounds the structured signals in coding guidance
    let groundedContext = '';
    if (geminiKey) {
      try {
        const gr = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text:
                `ICD-10-CM coding guidance: ground these structured CDI signals into correct coding logic. Distinguish confirmed diagnoses from suspected/possible diagnoses and exclude declined items from confirmed coding.\n\nSignals:\n${signalSummary}\n\nPatient: ${PATIENT_CONTEXT.split('\n').slice(0,4).join(' ')}`
              }] }],
              tools: [{ google_search: {} }],
            })
          }
        );
        const gd = await gr.json();
        groundedContext = gd.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch {}
    }

    // Step 3 — OpenAI maps structured signals + grounded guidance into the ICD table
    let newCodes = null;
    if (openaiKey) {
      try {
        const or = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are an ICD-10 coding specialist working inside an EHR.

Analyze the physician's CDI responses and extract the ICD-10 codes based on the CLINICAL SIGNALS in their language.

Rules:
- Use the structured signal intents as the primary source of truth.
- If a response starts with "CLARIFICATION", icdStatus MUST be "suspected" even if the sentence mentions an ICD-10 code.
- If a response starts with "DECLINED", icdStatus MUST be "declined".
- icdStatus "confirmed": physician used confirming language — "confirmed", "yes", "consistent with", "meets criteria", "stage II", "stage 2", "positive", "we have", "documenting"
- icdStatus "suspected": physician used uncertain language — "possible", "suspected", "consider", "might be", "monitoring", "not yet confirmed", "rule out", "could be"
- icdStatus "declined": physician declined — "not applicable", "chronic only", "not acute", "disagree", "no", "does not meet", starts with CLARIFICATION/DECLINED

IMPORTANT:
- CDI responses are NOT always about specific codes — read the CLINICAL CONTENT
- If physician says "possible pneumonia from infiltrates" → add J18.9 as suspected even if not in CDI list
- If physician says "AKI is actually chronic" → N17.9 declined, enrich N18.3 (CKD) as confirmed
- Extract what clinical reality the physician is describing, then map to codes
- Always include comorbidities E11.65, N18.3, I25.10 as confirmed (from H&P)

Patient: ${PATIENT_CONTEXT.split('\n').slice(0,4).join(' ')}
Coding guidance: ${groundedContext || 'Use ICD-10-CM MS-DRG coding rules.'}

Return ONLY JSON:
{"codes":[
  {"code":"R65.21","desc":"Septic Shock","ccMcc":"MCC","icdStatus":"confirmed","evidence":"physician confirmed vasopressor-dependent hypotension","source":"CDI Q1"},
  {"code":"N17.9","desc":"AKI Stage II","ccMcc":"CC","icdStatus":"suspected","evidence":"physician said possible, monitoring","source":"CDI Q2"},
  {"code":"E11.65","desc":"T2DM with hyperglycemia","ccMcc":"CC","icdStatus":"confirmed","evidence":"H&P comorbidity","source":"H&P"}
]}` },
              { role: 'user', content: `Structured CDI signals:\n${JSON.stringify(structuredSignals, null, 2)}\n\nRaw CDI responses:\n${answeredResponses}` },
            ],
            temperature: 0.05, max_tokens: 600,
            response_format: { type: "json_object" },
          }),
        });
        const od = await or.json();
        const parsed = JSON.parse(od.choices[0].message.content);
        newCodes = coerceAiIcdStatuses(parsed.codes || [], cdiResponseMap, currentAdjudications);
        // Only store codes that aren't declined (declined = excluded from table)
        setAiICDOverride(newCodes ? newCodes.filter(c => c.icdStatus !== 'declined') : null);
      } catch {
        setAiICDOverride(null);
      }
    }

    // Step 3 — DRG API uses only CONFIRMED codes (suspected not yet documented)
    if (newCodes && newCodes.length > 0) {
      const confirmedOnly = newCodes.filter(c => c.icdStatus === 'confirmed');
      // Find principal from confirmed codes (highest severity MCC first, then CC)
      const principalCode = confirmedOnly.find(c => c.ccMcc === 'MCC')?.code
        || confirmedOnly.find(c => c.ccMcc === 'CC')?.code
        || confirmedOnly[0]?.code;
      const secondaryCodes = confirmedOnly.filter(c => c.code !== principalCode).map(c => c.code);
      if (principalCode) {
        try {
          const drgRes = await fetch(DRG_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              principal_diagnosis: stripDot(principalCode),
              secondary_diagnoses: secondaryCodes.map(c => ({ code: stripDot(c), poa: 'Y' })),
              procedures: [], age_years: 68, sex: 'M', discharge_status: '01',
            }),
          });
          if (drgRes.ok) setRealDRG(apiToDRGDisplay(await drgRes.json()));
          else callDRGAPI(currentAnswers, null, currentAdjudications).then(r => setRealDRG(apiToDRGDisplay(r)));
        } catch { callDRGAPI(currentAnswers, null, currentAdjudications).then(r => setRealDRG(apiToDRGDisplay(r))); }
      }
    } else {
      // Fall back to standard answer-based DRG call
      callDRGAPI(currentAnswers, null, currentAdjudications).then(r => setRealDRG(apiToDRGDisplay(r)));
    }

    setIcdGenerating(false);
    setDrgLoading(false);
  };

  const documentCriterion = (key, text) => {
    setCriteriaDocState(prev => ({ ...prev, [key]: text || true }));
    setOpenCriteriaKey(null);
    setCriteriaCustomText('');
  };

  // Payer → criteria mapping (demo: Medicare FFS always, extendable for other payers)
  const payerMap = {
    "Medicare FFS":      { tab: 'tm',  label: "Two-Midnight Rule",   rule: "CMS §412.3",      color: "#065f46", bg: "#ecfdf5", border: "#6ee7b7" },
    "Medicare Advantage":{ tab: 'iq',  label: "InterQual®",          rule: "Change Healthcare",color: "#1a3f6b", bg: "#eff6ff", border: "#93c5fd" },
    "UnitedHealthcare":  { tab: 'iq',  label: "InterQual®",          rule: "Change Healthcare",color: "#1a3f6b", bg: "#eff6ff", border: "#93c5fd" },
    "Aetna":             { tab: 'mcg', label: "Milliman MCG",        rule: "MCG Health",       color: "#92400e", bg: "#fffbeb", border: "#fcd34d" },
    "Cigna":             { tab: 'mcg', label: "Milliman MCG",        rule: "MCG Health",       color: "#92400e", bg: "#fffbeb", border: "#fcd34d" },
  };
  const activePayer = "Medicare FFS";
  const payer = payerMap[activePayer];

  // Sync answers up to global state on every change
  const recordAnswer = (key, val) => {
    const updated = { ...answers, [key]: val };
    setAnswers(updated);
    setGlobalAnswers && setGlobalAnswers(prev => ({ ...prev, [key]: val }));
  };

  // 3 targeted CDI queries — concise, specific, not overwhelming
  const queries = [
    {
      key: "q1", code: "R65.21", desc: "Septic Shock", type: "MCC",
      question: "Your note describes suspected infection, persistent hypotension requiring vasopressor support to maintain MAP ≥65 mm Hg, and lactate >2 mmol/L despite adequate fluid resuscitation. These findings may be consistent with septic shock. Please clarify the diagnosis that best reflects your clinical judgment.",
      dictText: "Confirmed — Septic Shock (R65.21). Vasopressor-dependent hypotension, lactate 4.2 despite resuscitation. Norepinephrine 0.08 mcg/kg/min to maintain MAP ≥65.",
      options: [
        "Yes — Septic Shock (R65.21). Norepinephrine-dependent, lactate 4.2. Meets septic shock criteria.",
        "Yes — Severe Sepsis (R65.20). Vasopressor requirement still being assessed; will re-evaluate at 6h.",
        "Uncertain — reassessing hemodynamics after resuscitation; will document by evening rounds.",
      ],
      grounding: {
        fhir: "Lactate 4.2 mmol/L (Observation LOINC 2524-7) + Norepinephrine 0.08 mcg/kg/min active (MedicationRequest RxNorm 7512) — both present simultaneously",
        guideline: { src: "Sepsis-3 (Singer, JAMA 2016)", text: "Lactate ≥4 mmol/L OR vasopressor requirement to maintain MAP ≥65 despite adequate IVF = Septic Shock. Both criteria met in this patient." },
        interqual: {
          level: "Level 4 — Critical Care",
          source: "InterQual® Acute Care Adult Criteria · Change Healthcare 2025",
          criteria: [
            { met: true,  text: "Vasopressor required to maintain MAP ≥65 mmHg — Norepinephrine 0.08 mcg/kg/min active" },
            { met: true,  text: "Serum lactate ≥2.0 mmol/L indicating tissue hypoperfusion — patient: 4.2 mmol/L" },
            { met: true,  text: "IV crystalloid resuscitation ≥30 mL/kg administered — 2,100 mL NS given" },
            { met: true,  text: "Continuous hemodynamic monitoring required — arterial line + ICU-level nursing" },
          ],
          determination: "IP admission medically necessary — all Level 4 Critical Care criteria met. Vasopressor dependency alone satisfies IP necessity; observation status is clinically unsafe.",
        },
        criteria: [
          { label: "Milliman MCG", detail: "Milliman Care Guidelines: IV vasoactive medications = maximum acuity tier; medical necessity for inpatient admission is automatic with vasopressor use." },
          { label: "Two-Midnight §412.3", detail: "CMS: vasopressor requirement is explicitly cited in Two-Midnight attestation language. Physician must document 'vasopressor-dependent septic shock' in H&P for IP justification." },
        ],
        denials: [
          { payer: "UnitedHealthcare", rate: "31%", barW: "62%", reason: "MCC (R65.21) not attested in physician A&P — nursing documentation alone insufficient for MCC qualification" },
          { payer: "Aetna MA", rate: "18%", barW: "36%", reason: "Severity in nursing notes only; physician co-signature on Septic Shock documentation missing" },
          { payer: "Medicare FFS", rate: "8%", barW: "16%", reason: "R65.21 claimed without linking N39.0 organism source — MDC-18 grouper rejects unlinked Septic Shock" },
        ],
        mdc: "MDC-18", drgCluster: "DRG 870–872 cluster · Q1–Q3 2025",
        outcome: "DRG 871 → 870 (+$18,400) · Denial risk drops from 31% → <3%",
      },
    },
    {
      key: "q2", code: "N17.9", desc: "Acute Kidney Injury", type: "CC",
      question: "Creatinine has increased from 1.4 mg/dL to 2.8 mg/dL over [timeframe], which may be consistent with KDIGO Stage 2 acute kidney injury. Please clarify the diagnosis that best reflects your clinical judgment.",
      dictText: "AKI Stage II (N17.9) — prerenal, in the setting of septic shock. Creatinine doubled from baseline. Pip/Tazo dose-adjusted. Monitoring for recovery with resuscitation.",
      options: [
        "AKI Stage II (N17.9) — prerenal, sepsis-related. Creatinine 2.8 from 1.4 baseline. Pip/Tazo renally adjusted. Trending.",
        "AKI Stage I (N17.9) — mild creatinine rise; monitoring. Not yet dose-adjusting medications.",
        "Chronic rise from CKD progression — not an acute injury event at this time.",
      ],
      grounding: {
        fhir: "Creatinine 2.8 mg/dL (Observation LOINC 2160-0) + baseline 1.4 mg/dL confirmed via prior Encounter (nephrology visit 08/2025) — 100% rise in 48h",
        guideline: { src: "KDIGO AKI Guidelines (2012)", text: "Serum creatinine rise ≥2× baseline within 48h = AKI Stage II. Stage must be explicitly documented by physician — 'elevated creatinine' without staging does not qualify for CC credit." },
        interqual: {
          level: "Level 3–4 — Acute Care (elevated to Level 4 by concurrent septic shock)",
          source: "InterQual® Acute Care Adult Criteria · Change Healthcare 2025",
          criteria: [
            { met: true,  text: "SCr ≥2× baseline within 48h — patient: 2.8 vs 1.4 mg/dL = 100% rise = KDIGO Stage II (threshold: ≥1.5× baseline for Stage I)" },
            { met: true,  text: "Oliguria <0.5 mL/kg/hr documented — UO 8 mL/hr on admission; inadequate for body weight" },
            { met: true,  text: "IV medications requiring renal dose adjustment actively ordered — Pip/Tazo renally dosed" },
            { met: true,  text: "Serial renal function monitoring required q6–12h — cannot be managed in outpatient or observation setting" },
          ],
          determination: "AKI Stage II in sepsis context — inpatient-level monitoring and management required. Outpatient or OBS management is unsafe given rate of creatinine rise and oliguria.",
        },
        criteria: [
          { label: "Milliman MCG", detail: "Milliman: AKI in sepsis = sepsis-related organ failure; must be co-documented with sepsis diagnosis and dose-adjustment note (Pip/Tazo renal dosing already ordered)." },
          { label: "Two-Midnight §412.3", detail: "Serial Cr trending q6h and renal-dose antibiotic management = documented inpatient-level service intensity required for Two-Midnight justification." },
        ],
        denials: [
          { payer: "Aetna MA", rate: "22%", barW: "44%", reason: "'Elevated creatinine' without KDIGO staging not accepted as CC — physician must explicitly state Stage II in A&P" },
          { payer: "UnitedHealthcare", rate: "15%", barW: "30%", reason: "AKI documented without linking to sepsis causation — treated as standalone lab finding, CC credit denied" },
          { payer: "Cigna", rate: "9%", barW: "18%", reason: "Baseline creatinine not cited in A&P — payer assumed CKD progression rather than acute injury, staging rejected" },
        ],
        mdc: "MDC-18", drgCluster: "DRG 870–872 · N17.9 as secondary CC",
        outcome: "AKI CC confirmed · DRG weight increment · +$4,200 · Denial risk drops from 22% → <4%",
      },
    },
    {
      key: "q3", code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC",
      question: "GCS 13 (E3V4M6), oriented ×1, no focal neuro deficits, no prior baseline AMS. No sedation on board. Is this altered mental status consistent with Metabolic Encephalopathy (G93.41) in the setting of sepsis?",
      dictText: "Metabolic Encephalopathy (G93.41) — sepsis-associated. GCS 13, oriented ×1. No structural or toxic cause identified. AMS is a manifestation of systemic sepsis.",
      options: [
        "Yes — Sepsis-Associated Encephalopathy (G93.41). GCS 13, no structural cause, AMS consistent with systemic sepsis.",
        "Yes — Metabolic Encephalopathy (G93.41). AMS from combined acidosis + uremia from AKI, attributable to sepsis.",
        "No — AMS is mild and likely medication/fatigue effect; not a separate diagnosis.",
      ],
      grounding: {
        fhir: "GCS 13 (Observation LOINC 9269-2) · Orientation ×1 documented · No sedatives on MAR (MedicationRequest checked) · No CT structural finding (DiagnosticReport) — exclusions automated",
        guideline: { src: "SCCM SAE Consensus (Sonneville, Intensive Care Med 2023)", text: "Sepsis-Associated Encephalopathy defined as diffuse brain dysfunction in sepsis, without evidence of direct CNS infection or structural pathology. GCS <15 with no pharmacologic or structural cause = SAE." },
        interqual: {
          level: "Level 3–4 — Acute Care / CNS Organ Dysfunction",
          source: "InterQual® Acute Care Adult Criteria · Change Healthcare 2025",
          criteria: [
            { met: true,  text: "GCS ≤14 or acute change from neurologic baseline — patient: GCS 13 (E3V4M6), oriented ×1, no prior AMS" },
            { met: true,  text: "Metabolic etiology identified and under active treatment — sepsis confirmed as cause" },
            { met: true,  text: "Structural CNS cause excluded — CT head reviewed (no mass, bleed, or infarct); no focal neuro deficits" },
            { met: true,  text: "Pharmacologic cause excluded — no sedatives, opioids, or CNS-active agents on MAR at time of AMS" },
            { met: true,  text: "Continuous neurological safety monitoring required — q4h neuro checks; cannot be managed outpatient" },
          ],
          determination: "Metabolic Encephalopathy qualifies as MCC only when documented with ICD-specific language in physician A&P — 'confusion' or 'AMS' alone does not satisfy InterQual or coding criteria.",
        },
        criteria: [
          { label: "Milliman MCG", detail: "Milliman: Sepsis-associated CNS dysfunction = organ failure component adding MCC weight. Must be co-documented with septic shock; does not stand alone as MCC." },
          { label: "Two-Midnight §412.3", detail: "Neurologic checks q4h and continuous monitoring for AMS = documented inpatient-level monitoring intensity. Supports Two-Midnight service criterion." },
        ],
        denials: [
          { payer: "Cigna", rate: "14%", barW: "28%", reason: "AMS documented as 'confusion' — not accepted as Metabolic Encephalopathy (G93.41) without ICD-specific language in physician note" },
          { payer: "UnitedHealthcare", rate: "11%", barW: "22%", reason: "Encephalopathy not distinguished from delirium or medication effect — ambiguous documentation triggers MCC rejection" },
          { payer: "Humana MA", rate: "8%", barW: "16%", reason: "No explicit exclusion of structural CNS cause documented — MCC rejected pending CT head or neurology attestation" },
        ],
        mdc: "MDC-18", drgCluster: "DRG 870 MCC confirmation · G93.41",
        outcome: "Second MCC confirmed (G93.41) · +$8,900 · Denial risk drops from 14% → <2%",
      },
    },
  ];
  const answered = Object.keys(answers).length;

  // ── Build the living note (left panel) ────────────────────────────────────
  const q1Yes       = getAnswerAdjudication('q1', answers, cdiAdjudications).intent === 'confirmed';
  const q2Yes       = getAnswerAdjudication('q2', answers, cdiAdjudications).intent === 'confirmed';
  const q3Yes       = getAnswerAdjudication('q3', answers, cdiAdjudications).intent === 'confirmed';
  const renderedAddendumState = ['q1', 'q2', 'q3'].reduce((acc, key) => {
    if (addendumState[key]) {
      acc[key] = addendumState[key];
    } else if (cdiAdjudications[key]) {
      acc[key] = {
        text: cdiAdjudications[key].text,
        status: cdiAdjudications[key].status,
        icdStatus: cdiAdjudications[key].icdStatus,
      };
    } else {
      acc[key] = null;
    }
    return acc;
  }, {});
  // Physician clarified but did not confirm — show their note as a clarification
  const q1Clarified = renderedAddendumState.q1?.status === 'clarified';
  const q2Clarified = renderedAddendumState.q2?.status === 'clarified';
  const q3Clarified = renderedAddendumState.q3?.status === 'clarified';
  // Pending addenda
  const q1Pending   = !q1Yes && !q1Clarified && renderedAddendumState.q1?.status === 'pending';
  const q2Pending   = !q2Yes && !q2Clarified && renderedAddendumState.q2?.status === 'pending';
  const q3Pending   = !q3Yes && !q3Clarified && renderedAddendumState.q3?.status === 'pending';
  const p1Yes = answers.p1 && answers.p1.includes("02HV33Z");
  const p2Yes = answers.p2 && answers.p2.includes("0T9B7ZZ");
  const diagAnswered = ['q1','q2','q3'].filter(k => answers[k]).length;
  const pcsAnswered  = ['p1','p2'].filter(k => answers[k]).length;

  const noteBlocks = [
    {
      id: "header",
      lines: [
        converted ? "ADMISSION H&P — Patel, Anil MD" : "OBSERVATION NOTE — Patel, Anil MD",
        "04/15/2026 17:30  ·  MRN 00000001  ·  Enc 2026-0415-1847",
        "Service: Internal Medicine  ·  Payer: Medicare FFS",
      ],
      style: "meta",
    },
    {
      id: "cc",
      lines: [
        "CHIEF COMPLAINT",
        "Fever, altered mental status, and hypotension × 6 hours.",
      ],
      style: "section",
    },
    {
      id: "hpi",
      lines: [
        "HISTORY OF PRESENT ILLNESS",
        "68M with T2DM (A1c 8.2), HTN, CKD Stage 3 (baseline Cr 1.4),",
        "and s/p CABG 2019. Presents with 2-day history of progressive",
        "fever, worsening confusion, and decreased urine output × 12h.",
        "Per family, found increasingly obtunded at home. Denies chest",
        "pain, shortness of breath, cough. EMS: BP 82/54, T 103.2°F.",
        "2100 mL NS given in ED; MAP improved to 62 post-resuscitation.",
      ],
      style: "normal",
    },
    {
      id: "pmh",
      lines: [
        "PAST MEDICAL / SURGICAL HISTORY",
        "  · Type 2 DM (A1c 8.2)  · HTN  · CKD Stage 3  · s/p CABG 2019",
        "ALLERGIES:  Penicillin → Rash",
        "MEDS:  Metformin 500mg BD (held)  · Amlodipine 5mg QD",
        "       Atorvastatin 40mg QHS  · Lisinopril 10mg QD (held)",
      ],
      style: "normal",
    },
    {
      id: "obj",
      lines: [
        "OBJECTIVE",
        "Vitals:  T 103.2°F  HR 118  BP 82/54 → 94/62 post-IVF",
        "         RR 26  SpO₂ 91% on 2L NC  GCS 13 (E3V4M6)",
        "Exam:    Ill-appearing, diaphoretic. Tachycardic, regular.",
        "         Bibasilar crackles. Mild suprapubic tenderness.",
        "         Oriented ×1, simple commands only.",
        "Labs:    WBC 18.4  Lactate 4.2↑↑  Cr 2.8 (base 1.4)↑",
        "         Procal 8.7  pH 7.28  HCO₃ 16  Glucose 242",
        "         Blood Cx ×2 drawn  ·  UA + Urine Cx sent",
      ],
      style: "normal",
    },
    // A/P items: 3 states each — original | pending addendum (amber) | approved (inline)
    {
      id: "ap-header",
      lines: ["ASSESSMENT & PLAN", ""],
      style: "section",
    },
    {
      id: "ap1",
      lines: q1Yes ? [
        "1. SEPTIC SHOCK (R65.21) — confirmed.",
        "   Vasopressor-dependent. Norepi 0.08 mcg/kg/min. Lactate 4.2. Sepsis-3 met.",
        "   Vancomycin + Pip/Tazo IV (renal-dosed). Cultures pending.",
      ] : q1Clarified ? [
        "1. FEVER + HYPOTENSION — unclear source. T 103.2°F, MAP 54.",
        "   IVF resuscitation. UTI possible source. Antibiotics started.",
        "   Physician note: " + (renderedAddendumState.q1?.text || ''),
      ] : q1Pending ? [
        "1. [ADDENDUM PENDING]",
        "   " + (renderedAddendumState.q1?.text || ''),
      ] : [
        "1. FEVER + HYPOTENSION — unclear source. T 103.2°F, MAP 54.",
        "   IVF resuscitation. UTI possible source. Antibiotics started.",
      ],
      style: q1Yes ? "added" : q1Clarified ? "clarified" : q1Pending ? "pending" : "normal",
    },
    {
      id: "ap2",
      lines: q2Yes ? [
        "2. ACUTE KIDNEY INJURY, Stage II (N17.9) — confirmed.",
        "   Cr 2.8 from 1.4 (KDIGO II). Prerenal, sepsis-related. Pip/Tazo renally dosed.",
      ] : q2Clarified ? [
        "2. ELEVATED CREATININE — Cr 2.8 (baseline 1.4, likely prerenal).",
        "   Foley. BMP q6h. Dose-adjusted Pip/Tazo. Hold Metformin + Lisinopril.",
        "   Physician note: " + (renderedAddendumState.q2?.text || ''),
      ] : q2Pending ? [
        "2. [ADDENDUM PENDING]",
        "   " + (renderedAddendumState.q2?.text || ''),
      ] : [
        "2. ELEVATED CREATININE — Cr 2.8 (baseline 1.4, likely prerenal).",
        "   Foley. BMP q6h. Dose-adjusted Pip/Tazo. Hold Metformin + Lisinopril.",
      ],
      style: q2Yes ? "added" : q2Clarified ? "clarified" : q2Pending ? "pending" : "normal",
    },
    {
      id: "ap3",
      lines: q3Yes ? [
        "3. METABOLIC ENCEPHALOPATHY (G93.41) — confirmed.",
        "   GCS 13, oriented ×1. CT head negative. Sepsis-associated. Neuro checks q4h.",
      ] : q3Clarified ? [
        "3. ALTERED MENTAL STATUS — GCS 13, oriented ×1.",
        "   CT head ordered. Metabolic/infectious cause. Neuro checks q4h.",
        "   Physician note: " + (renderedAddendumState.q3?.text || ''),
      ] : q3Pending ? [
        "3. [ADDENDUM PENDING]",
        "   " + (renderedAddendumState.q3?.text || ''),
      ] : [
        "3. ALTERED MENTAL STATUS — GCS 13, oriented ×1.",
        "   CT head ordered. Metabolic/infectious cause. Neuro checks q4h.",
      ],
      style: q3Yes ? "added" : q3Clarified ? "clarified" : q3Pending ? "pending" : "normal",
    },
    {
      id: "ap-rest",
      lines: [
        "",
        "4. HYPERGLYCEMIA — Glucose 242 (T2DM, A1c 8.2).",
        "   Insulin sliding scale q6h. Hold Metformin given renal status.",
        "",
        "5. HEMODYNAMIC / MONITORING PLAN",
        "   Arterial line placed. Hourly vitals. Continuous telemetry.",
      ],
      style: "normal",
    },
    ...(converted ? [{
      id: "status",
      lines: [
        "ADMISSION STATUS: INPATIENT",
        "Two-Midnight Rule criteria met. Expected LOS: 4–6 days.",
        "Payer: Medicare FFS · CMS §412.3 attestation documented.",
      ],
      style: "status",
    }] : []),
    ...(q3Yes ? [{
    }] : [undefined]).filter(Boolean),
    ...(converted ? [{
      id: "procs",
      lines: [
        "PROCEDURES",
        "· Right IJ central venous catheter — 04/15 17:42 (Dr. Chen)",
        "  Post-procedure CXR: good position, no pneumothorax.",
        "  Indication: vasopressor administration via central access.",
        "· Foley catheter (18Fr) — 04/15 16:50",
        "  Indication: hourly UO monitoring (AKI + sepsis workup).",
      ],
      style: "section",
    }] : []),
  ];

  const noteStyleMap = {
    meta:       { bg: "transparent", border: "transparent",  color: "#888",    fw: 400 },
    section:    { bg: "transparent", border: "transparent",  color: "#003366", fw: 700 },
    normal:     { bg: "transparent", border: "transparent",  color: "#222",    fw: 400 },
    status:     { bg: "#eff6ff",     border: "#93c5fd",      color: "#1e40af", fw: 700 },
    added:      { bg: "#f0fdf4",     border: "#6ee7b7",      color: "#065f46", fw: 400 },
    confirmed:  { bg: "#f0fdf4",     border: "transparent",  color: "#059669", fw: 400 },
    pending:    { bg: "#fffbeb",     border: "#fcd34d",      color: "#92400e", fw: 400 },
    clarified:  { bg: "#f8fafc",     border: "#e2e8f0",      color: "#475569", fw: 400 },
  };

  // CDI cards for the right panel
  const cdiCards = [
    {
      key: "q1",
      evidence: "Lactate 4.2 mmol/L · Norepinephrine 0.08 mcg/kg/min initiated · MAP 54 · qSOFA 3/3",
      gap:      "Your note describes suspected infection, persistent hypotension requiring vasopressor support to maintain MAP ≥65 mm Hg, and lactate >2 mmol/L despite adequate fluid resuscitation. These findings may be consistent with septic shock. Please clarify the diagnosis that best reflects your clinical judgment.",
      add:      "1. SEPTIC SHOCK (R65.21)",
      noteLines: [
        "Septic shock suspected. The patient has suspected infection with persistent hypotension requiring vasopressor support to maintain MAP ≥65 mm Hg and elevated lactate despite adequate fluid resuscitation.",
      ],
      options: [
        { label: "Confirmed — Septic Shock (R65.21)", answer: "R65.21 Septic Shock — vasopressor-dependent, confirmed", style: "primary" },
        { label: "Severe Sepsis (R65.20) — still titrating vasopressor", answer: "R65.20 Severe Sepsis — vasopressor requirement still being assessed, will re-evaluate", style: "secondary" },
        { label: "Will document at next rounds", answer: "Deferred — hemodynamics evolving, will document by evening rounds", style: "defer" },
        { label: "Not applicable", answer: "Not applicable to this patient at this time", style: "decline" },
      ],
    },
    {
      key: "q2",
      evidence: "Creatinine 2.8 vs. baseline 1.4 — 100% rise (KDIGO Stage II threshold: ≥2× baseline) · UO 15 mL/hr on admission",
      gap:      "Creatinine has increased from 1.4 mg/dL to 2.8 mg/dL over [timeframe], which may be consistent with KDIGO Stage 2 acute kidney injury. Please clarify the diagnosis that best reflects your clinical judgment.",
      add:      "2. AKI, Stage II (N17.9)",
      noteLines: [
        "Acute Kidney Injury, Stage II (N17.9) — creatinine 2.8 from baseline 1.4 (100% rise within 48h, KDIGO Stage II). Etiology: prerenal in the setting of hemodynamic compromise. Pip/Tazo renally dose-adjusted. Foley in place — monitoring UO hourly, BMP q6h.",
      ],
      options: [
        { label: "AKI Stage II (N17.9) — prerenal, sepsis-related", answer: "N17.9 AKI Stage II — prerenal, sepsis-related, confirmed", style: "primary" },
        { label: "AKI Stage I — mild, monitoring", answer: "N17.9 AKI Stage I — mild creatinine rise, monitoring trend", style: "secondary" },
        { label: "Chronic from CKD, not acute", answer: "Chronic kidney disease progression — not an acute injury event", style: "decline" },
      ],
    },
    {
      key: "q3",
      evidence: "GCS 13 · Oriented ×1 · No sedation on MAR · CT head: no structural cause · Acute illness context",
      gap:      "Your note documents altered mental status with GCS 13. With CT head negative and no sedatives, this is consistent with Metabolic Encephalopathy (G93.41) in the setting of acute illness — a specific, codeable diagnosis.",
      add:      "3. Metabolic Encephalopathy (G93.41)",
      noteLines: [
        "Metabolic Encephalopathy (G93.41) — GCS 13, oriented ×1. CT head negative for structural cause. No sedating medications on MAR. Attributed to metabolic derangements in the setting of acute illness. Neuro checks q4h ordered, CAM screening initiated.",
      ],
      options: [
        { label: "Metabolic Encephalopathy (G93.41) — sepsis-associated", answer: "G93.41 Metabolic Encephalopathy — sepsis-associated, confirmed", style: "primary" },
        { label: "Possible — still assessing, CT pending review", answer: "Possible G93.41 — AMS present, still assessing cause, will document definitively", style: "secondary" },
        { label: "Not a separate diagnosis — mild AMS only", answer: "No — mild AMS likely fatigue/medication effect, not a codeable diagnosis", style: "decline" },
      ],
    },
  ];

  // ICD-10-PCS procedure cards — shown after diagnosis CDI is complete
  const pcsCards = [
    {
      key: "p1",
      pcsCode: "02HV33Z",
      evidence: "Procedure note: CVC inserted right internal jugular · 04/15 17:42 · by Dr. Chen (Procedures) · required for Norepinephrine infusion via central access",
      gap:      "Not in your note — ICD-10-PCS 02HV33Z (Insertion of Infusion Device, Superior Vena Cava, Percutaneous Approach). Required for CLABSI bundle tracking.",
      add:      "  CVC — Right IJ (02HV33Z) · vasopressor access.",
      noteLines: [
        "Procedures:",
        "  CVC — Right IJ (02HV33Z) · 04/15 17:42",
        "  Central venous access for vasopressor infusion.",
      ],
      onYes: () => recordAnswer('p1', "02HV33Z CVC insertion confirmed — Right IJ, vasopressor access"),
      onNo:  () => recordAnswer('p1', "Skip — CVC not documented"),
    },
    {
      key: "p2",
      pcsCode: "0T9B7ZZ",
      evidence: "Nursing MAR: Foley catheter 18Fr placed 04/15 16:50 · strict I&O initiated · UO 15 mL/hr × 4h on admit (AKI monitoring + sepsis source isolation)",
      gap:      "Not in your note — ICD-10-PCS 0T9B7ZZ (Drainage of Bladder, Via Natural or Artificial Opening). Required for CAUTI bundle tracking.",
      add:      "  Urinary catheter (0T9B7ZZ) · AKI monitoring.",
      noteLines: [
        "  Urinary catheter (0T9B7ZZ) · 04/15 16:50",
        "  18Fr Foley — AKI monitoring, source isolation.",
      ],
      onYes: () => recordAnswer('p2', "0T9B7ZZ urinary catheterization confirmed — AKI monitoring"),
      onNo:  () => recordAnswer('p2', "Skip — Foley not documented"),
    },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: 440, border: "1px solid #e5e7eb" }}>

      {/* ── LEFT: Living Note ─────────────────────────────────────────────── */}
      <div style={{ borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column" }}>
        {/* Note header */}
        <div style={{ padding: "6px 14px", background: "#f4f6f8", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#374151" }}>📄 Patient Note</span>
          <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: converted ? "#059669" : "#d97706", fontWeight: 700 }}>
            {converted ? "● INPATIENT" : "● OBSERVATION"}
          </span>
        </div>

        {/* Note evolution strip — shown when converted */}
        {converted && (
          <div style={{ padding: "5px 14px", background: "#1e293b", display: "flex", alignItems: "center", gap: 0 }}>
            {[
              { id: 'q1', icon: '💊', label: 'Sepsis / Shock' },
              { id: 'q2', icon: '🫘', label: 'AKI' },
              { id: 'q3', icon: '🧠', label: 'Encephalopathy' },
            ].map((item, i) => {
              const ad = renderedAddendumState[item.id];
              const isApproved  = ad?.status === 'approved';
              const isClarified = ad?.status === 'clarified';
              const isPending   = ad?.status === 'pending';
              return (
                <div key={item.id} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                    <span style={{ fontSize: 10 }}>{item.icon}</span>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7, color: "rgba(255,255,255,0.5)", lineHeight: 1.3 }}>{item.label}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 2, marginTop: 2 }}>
                      {/* Original */}
                      <span style={{ width: 20, height: 4, borderRadius: 2, background: "#475569" }} title="Original" />
                      <span style={{ fontFamily: "Tahoma", fontSize: 6, color: "rgba(255,255,255,0.3)" }}>→</span>
                      {/* Pending */}
                      <span style={{ width: 20, height: 4, borderRadius: 2, background: isPending || isApproved ? "#fbbf24" : "#334155" }} title="Addendum pending" />
                      <span style={{ fontFamily: "Tahoma", fontSize: 6, color: "rgba(255,255,255,0.3)" }}>→</span>
                      {/* Approved / Clarified */}
                      <span style={{ width: 20, height: 4, borderRadius: 2, background: isApproved ? "#34d399" : isClarified ? "#94a3b8" : "#334155" }} title={isApproved ? "Approved" : isClarified ? "Clarified" : "Not yet documented"} />
                    </div>
                    <span style={{ fontFamily: "Tahoma", fontSize: 7, color: isApproved ? "#34d399" : isClarified ? "#94a3b8" : isPending ? "#fbbf24" : "rgba(255,255,255,0.3)", marginTop: 2 }}>
                      {isApproved ? "✓ documented" : isClarified ? "⚑ clarified" : isPending ? "⟳ pending" : "original"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* Note body */}
        <div style={{ padding: "14px 16px", flex: 1, overflowY: "auto" }}>

          {/* Static note sections — header, CC, HPI, PMH, Objective always shown */}
          {noteBlocks.filter(b => ['header','cc','hpi','pmh','obj'].includes(b.id)).map((block, bi) => {
            const s = noteStyleMap[block.style];
            const indented = block.style === "added" || block.style === "status";
            const isSection = block.style === "section";
            const isConfirmed = block.style === "confirmed";

            // Confirmed blocks render as slim inline annotation, not a full note block
            if (isConfirmed) return (
              <div key={block.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 0 4px 0" }}>
                <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", fontWeight: 600 }}>{block.lines[0]}</span>
              </div>
            );

            return (
              <div key={block.id} style={{
                marginBottom: isSection ? 2 : 8,
                marginTop: isSection && bi > 0 ? 10 : 0,
                paddingLeft: indented ? 10 : 0,
                borderLeft: `3px solid ${s.border}`,
                background: s.bg,
                paddingTop: indented ? 4 : 0,
                paddingBottom: indented ? 4 : 0,
                paddingRight: indented ? 8 : 0,
              }}>
                {block.lines.map((line, i) => (
                  <div key={i} style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: i === 0 && isSection ? 9 : 10,
                    color: line === "" ? "transparent" : s.color,
                    fontWeight: (i === 0 && (block.style === "added" || isSection)) ? 700 : s.fw,
                    lineHeight: line === "" ? 0.5 : 1.65,
                    letterSpacing: isSection && i === 0 ? 0.5 : 0,
                  }}>
                    {line || " "}
                  </div>
                ))}
                {(block.style === "added" || block.style === "status") && (
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: block.style === "status" ? "#1d4ed8" : "#059669", marginTop: 3, opacity: 0.8 }}>
                    {block.style === "status" ? "⟳ Updated by Docstribe" : "✓ Added to note"}
                  </div>
                )}
              </div>
            );
          })}
          {/* ── A&P Section — comprehensive note or individual blocks ── */}
          {noteGenerating ? (
            /* Updating indicator */
            <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "12px 0 4px 0" }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#5b21b6" }}>Updating note…</span>
            </div>
          ) : comprehensiveNote ? (
            /* ── Comprehensive AI-generated A&P — integrates all physician responses ── */
            <div style={{ marginBottom: 10 }}>
              {/* A&P section header */}
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 9, fontWeight: 700, color: "#003366", marginBottom: 6, marginTop: 10, letterSpacing: 0.5 }}>
                ASSESSMENT & PLAN
              </div>
              {/* The comprehensive note text — split on numbered items for clean rendering */}
              {comprehensiveNote.split('\n').map((line, i) => {
                const isBlank = !line.trim();
                const isDiagnosis = /^\d+\./.test(line.trim());
                return (
                  <div key={i} style={{
                    fontFamily: "Tahoma", fontSize: 10, lineHeight: isBlank ? 0.6 : 1.7,
                    color: "#222", fontWeight: isDiagnosis ? 600 : 400,
                    marginTop: isDiagnosis && i > 0 ? 8 : 0,
                    paddingLeft: isDiagnosis ? 0 : (line.startsWith('   ') || line.startsWith('\t') ? 14 : 0),
                  }}>
                    {isBlank ? ' ' : line}
                  </div>
                );
              })}
              {/* Status block if converted */}
              {converted && (
                <div style={{ marginTop: 12, paddingLeft: 10, borderLeft: "3px solid #93c5fd", background: "#eff6ff", padding: "5px 10px" }}>
                  <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, fontWeight: 700, color: "#1e40af" }}>ADMISSION STATUS: INPATIENT</div>
                  <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: "#1e40af" }}>Two-Midnight Rule criteria met. Expected LOS: 4–6 days. Payer: Medicare FFS.</div>
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#1d4ed8", marginTop: 2, opacity: 0.8 }}>⟳ Updated by Docstribe</div>
                </div>
              )}
            </div>
          ) : (
            /* ── Fallback: individual A&P blocks ── */
            <>
              {noteBlocks.filter(b => ['ap-header','ap1','ap2','ap3','ap-rest','status','confirmed','procs'].includes(b.id)).map((block, bi) => {
                const s = noteStyleMap[block.style];
                const indented   = block.style === "added" || block.style === "status";
                const isSection  = block.style === "section";
                const isConfirmed = block.style === "confirmed";
                const isPending  = block.style === "pending";
                const isClarified = block.style === "clarified";

                if (isConfirmed) return (
                  <div key={block.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 0 4px 0" }}>
                    <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", fontWeight: 600 }}>{block.lines[0]}</span>
                  </div>
                );

                return (
                  <div key={block.id} style={{
                    marginBottom: isSection ? 2 : 8,
                    marginTop: isSection && bi > 0 ? 10 : 0,
                    paddingLeft: indented || isPending || isClarified ? 10 : 0,
                    borderLeft: `3px solid ${s.border}`,
                    background: s.bg,
                    paddingTop: (indented || isPending || isClarified) ? 4 : 0,
                    paddingBottom: (indented || isPending || isClarified) ? 4 : 0,
                    paddingRight: (indented || isPending || isClarified) ? 8 : 0,
                  }}>
                    {block.lines.map((line, i) => (
                      <div key={i} style={{
                        fontFamily: "'Courier New', monospace",
                        fontSize: i === 0 && isSection ? 9 : 10,
                        color: line === "" ? "transparent" : s.color,
                        fontWeight: (i === 0 && (block.style === "added" || isSection)) ? 700 : s.fw,
                        lineHeight: line === "" ? 0.5 : 1.65,
                        letterSpacing: isSection && i === 0 ? 0.5 : 0,
                      }}>
                        {line || " "}
                      </div>
                    ))}
                    {(block.style === "added" || block.style === "status") && (
                      <div style={{ fontFamily: "Tahoma", fontSize: 8, color: block.style === "status" ? "#1d4ed8" : "#059669", marginTop: 3, opacity: 0.8 }}>
                        {block.style === "status" ? "⟳ Updated by Docstribe" : "✓ Added to note"}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {converted && orderPlanNotes.length > 0 && (
            <div style={{ marginTop: 10, marginBottom: 10, paddingLeft: 10, borderLeft: "3px solid #93c5fd", background: "#eff6ff", paddingTop: 5, paddingBottom: 5, paddingRight: 10 }}>
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 9, fontWeight: 700, color: "#1e40af", marginBottom: 4, letterSpacing: 0.4 }}>
                PLAN UPDATES
              </div>
              {orderPlanNotes.map((line, index) => (
                <div key={`${line}-${index}`} style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#1f2937", lineHeight: 1.6, marginBottom: index === orderPlanNotes.length - 1 ? 0 : 4 }}>
                  {line}
                </div>
              ))}
              <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#1d4ed8", marginTop: 3, opacity: 0.8 }}>
                ⟳ Added via Suggested Clinical Actions
              </div>
            </div>
          )}

          {/* Addendum element cards — shown when converted */}
          {converted && [
            { key: "q1", icon: "💊", label: "Septic Shock / Infection Source", original: "1. FEVER + HYPOTENSION — unclear source. Vasopressor initiated." },
            { key: "q2", icon: "🫘", label: "Renal Function / AKI", original: "2. ELEVATED CREATININE — Cr 2.8 (baseline 1.4), likely prerenal." },
            { key: "q3", icon: "🧠", label: "Mental Status / Encephalopathy", original: "3. ALTERED MENTAL STATUS — GCS 13, oriented ×1." },
          ].map(el => {
            const ad = renderedAddendumState[el.key];
            const isApproved   = ad?.status === 'approved';
            const isClarified  = ad?.status === 'clarified';
            const hasPending   = ad?.status === 'pending';
            const borderColor  = isApproved ? "#6ee7b7" : isClarified ? "#e2e8f0" : hasPending ? "#fcd34d" : "#e5e7eb";
            const headerBg     = isApproved ? "#f0fdf4" : isClarified ? "#f8fafc" : hasPending ? "#fffbeb" : "#f8fafc";
            const statusLabel  = isApproved ? "✓ Documented" : isClarified ? "⚑ Not yet confirmed" : hasPending ? "⟳ Pending" : "Original";
            const statusColor  = isApproved ? "#059669" : isClarified ? "#475569" : hasPending ? "#92400e" : "#9ca3af";
            return (
              <div key={el.key} style={{ marginBottom: 8, border: `1px solid ${borderColor}`, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ padding: "4px 8px", background: headerBg, display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 11 }}>{el.icon}</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: isApproved ? "#065f46" : "#374151" }}>{el.label}</span>
                  <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 7.5, color: statusColor, fontWeight: 600 }}>
                    {statusLabel}
                  </span>
                </div>
                <div style={{ padding: "4px 8px 3px 8px", fontFamily: "'Courier New', monospace", fontSize: 9.5, color: "#555", lineHeight: 1.55 }}>
                  {el.original}
                </div>
                {/* Show physician's clarification or confirmation */}
                {ad && ad.status !== 'declined' && (
                  <div style={{
                    margin: "0 8px 5px 8px", padding: "5px 8px",
                    background: isApproved ? "#f0fdf4" : "#f8fafc",
                    border: `1px solid ${isApproved ? "#86efac" : "#e2e8f0"}`,
                    borderRadius: 2,
                  }}>
                    <div style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, marginBottom: 2,
                      color: isApproved ? "#059669" : "#64748b",
                    }}>
                      {isApproved ? "✓ Documented in note" : "Physician's note:"}
                    </div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: isApproved ? "#065f46" : "#374151", lineHeight: 1.6, fontStyle: isClarified ? "italic" : "normal" }}>
                      {ad.text}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {/* DRG footer — live from API */}
        {converted && (() => {
          const drg = currentDRG(answers);
          return (
            <div style={{ padding: "7px 14px", background: drg.bg, borderTop: `2px solid ${drg.border}`, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "Courier New", fontSize: 14, fontWeight: 700, color: drg.color }}>
                DRG {drg.drg}
              </span>
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: drg.color }}>{drg.label} · wt {drg.wt}</span>
              {drgLoading && <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#888" }}>⟳</span>}
              <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>
                {realDRG ? "● Live API · MS-DRG V43.1" : "Updates as you complete note ↑"}
              </span>
            </div>
          );
        })()}
      </div>

      {/* ── RIGHT: Docstribe AI ───────────────────────────────────────────── */}
      <div style={{ background: "#fafaf9", display: "flex", flexDirection: "column" }}>
        {/* AI header */}
        <div style={{ padding: "8px 14px", background: "linear-gradient(135deg,#6d28d9,#4c1d95)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13 }}>🤖</span>
          <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff" }}>Docstribe</span>
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,0.6)", marginLeft: 4 }}>
            {!converted ? "Status Review" : "Complete your admission note"}
          </span>
          <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: "#a5f3fc" }} />
        </div>

        <div style={{ padding: "14px 14px", flex: 1, overflowY: "auto" }}>
          {!converted ? (
            /* ── Status determination ── */
            <div>

              {/* ── Payer → Criteria auto-selection banner ── */}
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderLeft: "4px solid #2563eb", padding: "9px 12px", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#1e40af", fontWeight: 700 }}>🏥 {activePayer}</span>
                  <span style={{ color: "#3b82f6", fontSize: 12 }}>→</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff", background: "#2563eb", padding: "2px 10px", borderRadius: 2 }}>
                    {payer.label}
                  </span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#fff", background: "#059669", padding: "1px 5px", borderRadius: 2, fontWeight: 700 }}>
                    AUTO-SELECTED
                  </span>
                </div>
                <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#1d4ed8", lineHeight: 1.6 }}>
                  Criteria applied per {payer.rule} &nbsp;·&nbsp;
                  UHC / Aetna / BCBS → InterQual® &nbsp;·&nbsp;
                  Milliman / MCG payers → MCG Guidelines &nbsp;·&nbsp;
                  Medicaid → State criteria
                </div>
              </div>

              {/* ── Admission criteria — always visible, tab auto-set by payer ── */}
              <div style={{ border: "1px solid #aab8c8", marginBottom: 12 }}>
                <div style={{ display: "flex", borderBottom: "2px solid #aab8c8" }}>
                  {[
                    { id: 'tm',  label: 'Two-Midnight', ac: '#065f46' },
                    { id: 'iq',  label: 'InterQual®',   ac: '#1a3f6b' },
                    { id: 'mcg', label: 'MCG',          ac: '#92400e' },
                  ].map(t => (
                    <div key={t.id} onClick={() => setCriteriaTab(t.id)} style={{
                      flex: 1, padding: "5px 4px", textAlign: "center", cursor: "pointer",
                      fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700,
                      background: criteriaTab === t.id ? t.ac : "#e8eef5",
                      color: criteriaTab === t.id ? "#fff" : "#444",
                      borderRight: "1px solid #aab8c8",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
                    }}>
                      {t.label}
                      {t.id === payer.tab && (
                        <span style={{ fontSize: 7, background: criteriaTab === t.id ? "rgba(255,255,255,0.25)" : "#2563eb", color: "#fff", padding: "0 4px", borderRadius: 2, fontWeight: 700 }}>
                          AUTO
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {criteriaTab === 'tm' && (
                  <CriteriaTabContent bg="#f0fdf4" criteria={[
                    {
                      key: "tm1", text: "≥2 midnights of medically necessary care expected",
                      documented: true,
                      sources: [{ label: "Docstribe — clinical progression assessment", detail: "Based on vasopressor dependency, pending cultures, IV antibiotic course · 4–6 days", color: "#5b21b6", bg: "#f5f3ff" }],
                    },
                    {
                      key: "tm2", text: "IP-level service intensity required",
                      documented: true,
                      sources: [
                        { label: "MAR", detail: "Norepinephrine gtt + IV Pip/Tazo active", color: "#5b21b6", bg: "#f5f3ff" },
                        { label: "Orders", detail: "q1h vitals · Foley · hemodynamic monitoring", color: "#065f46", bg: "#f0fdf4" },
                      ],
                    },
                    {
                      key: "tm3", text: "Physician attestation language in H&P",
                      documented: !!criteriaDocState["tm3"],
                      docText: criteriaDocState["tm3"],
                      sources: criteriaDocState["tm3"] ? [{ label: "Physician Note — H&P", detail: "Attestation added", color: "#1e40af", bg: "#eff6ff" }] : [],
                      chartSupports: "All Two-Midnight criteria are met clinically — explicit attestation phrase not yet in H&P note",
                      docOptions: [
                        { label: "Add standard attestation to H&P", text: "I expect this patient to require inpatient hospital care spanning at least two midnights based on vasopressor-dependent septic shock with multi-organ dysfunction. Expected LOS: 4–6 days." },
                        { label: "Add brief attestation", text: "Patient requires ≥2 midnights of inpatient care — septic shock with vasopressor requirement and multi-organ dysfunction." },
                      ],
                    },
                  ]} criteriaDocState={criteriaDocState} openKey={openCriteriaKey} setOpenKey={setOpenCriteriaKey} customText={criteriaCustomText} setCustomText={setCriteriaCustomText} onDocument={documentCriterion}>
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #bbf7d0" }}>
                      <CernerBtn primary={attestSigned} onClick={() => setAttestSigned(true)}>
                        {attestSigned ? "✓ Attestation Signed" : "Sign Two-Midnight Attestation"}
                      </CernerBtn>
                    </div>
                  </CriteriaTabContent>
                )}
                {criteriaTab === 'iq' && (
                  <CriteriaTabContent bg="#f0f6ff" criteria={[
                    {
                      key: "iq1", text: "Vasopressor for MAP ≥65 mmHg",
                      documented: true,
                      sources: [
                        { label: "MAR", detail: "Norepinephrine 0.08 mcg/kg/min active", color: "#5b21b6", bg: "#f5f3ff" },
                        { label: "Vitals", detail: "MAP 54 mmHg on admission", color: "#c2410c", bg: "#fff7ed" },
                      ],
                    },
                    {
                      key: "iq2", text: "Lactate ≥2 mmol/L",
                      documented: true,
                      sources: [{ label: "Lab: LOINC 2524-7", detail: "Lactate 4.2 mmol/L — 2× threshold", color: "#0e7490", bg: "#ecfeff" }],
                    },
                    {
                      key: "iq3", text: "Organ dysfunction ≥2 systems",
                      documented: true,
                      sources: [
                        { label: "Lab: Creatinine 2.8", detail: "Renal dysfunction — KDIGO Stage II", color: "#0e7490", bg: "#ecfeff" },
                        { label: "Vitals: MAP 58", detail: "Circulatory dysfunction", color: "#c2410c", bg: "#fff7ed" },
                        { label: "Physician Note", detail: "GCS 13 — CNS dysfunction documented", color: "#1e40af", bg: "#eff6ff" },
                      ],
                    },
                    {
                      key: "iq4", text: "Reassessment plan documented",
                      documented: !!criteriaDocState["iq4"],
                      docText: criteriaDocState["iq4"],
                      sources: criteriaDocState["iq4"] ? [{ label: "Physician Note", detail: "Reassessment plan added", color: "#1e40af", bg: "#eff6ff" }] : [],
                      chartSupports: "Active orders exist (q6h BMP, serial lactates) but physician's reassessment plan not explicitly stated in A&P",
                      docOptions: [
                        { label: "Add reassessment plan to A&P", text: "Reassessment plan: serial lactates q6h, BMP q6h for AKI trending, vasopressor wean when MAP consistently ≥65 off pressors." },
                        { label: "Add brief plan note", text: "Daily reassessment of vasopressor requirement, organ function, and antibiotic de-escalation per culture results." },
                      ],
                    },
                  ]} criteriaDocState={criteriaDocState} openKey={openCriteriaKey} setOpenKey={setOpenCriteriaKey} customText={criteriaCustomText} setCustomText={setCriteriaCustomText} onDocument={documentCriterion} />
                )}
                {criteriaTab === 'mcg' && (
                  <CriteriaTabContent bg="#fffbeb" criteria={[
                    {
                      key: "mcg1", text: "Vasopressor use — maximum severity tier",
                      documented: true,
                      sources: [
                        { label: "MAR", detail: "Norepinephrine gtt — maximum severity", color: "#5b21b6", bg: "#f5f3ff" },
                        { label: "Orders", detail: "Hemodynamic monitoring active", color: "#065f46", bg: "#f0fdf4" },
                      ],
                    },
                    {
                      key: "mcg2", text: "AKI in sepsis — renal dose adjustment",
                      documented: true,
                      sources: [
                        { label: "Lab: Creatinine 2.8", detail: "KDIGO Stage II — baseline 1.4", color: "#0e7490", bg: "#ecfeff" },
                        { label: "Orders", detail: "Pip/Tazo renally dosed — documented in orders", color: "#065f46", bg: "#f0fdf4" },
                      ],
                    },
                    {
                      key: "mcg3", text: "CNS dysfunction — sepsis-associated encephalopathy",
                      documented: !!criteriaDocState["mcg3"],
                      docText: criteriaDocState["mcg3"],
                      sources: criteriaDocState["mcg3"] ? [{ label: "Physician Note", detail: "Encephalopathy documented", color: "#1e40af", bg: "#eff6ff" }] : [],
                      chartSupports: "GCS 13, oriented ×1 documented in objective section — but Metabolic Encephalopathy (G93.41) not explicitly named in A&P",
                      docOptions: [
                        { label: "Add Metabolic Encephalopathy to A&P", text: "Metabolic Encephalopathy (G93.41) — sepsis-associated. GCS 13, oriented ×1. No structural cause on CT. Neuro checks q4h ordered." },
                        { label: "Document as AMS in context of sepsis", text: "Altered mental status — sepsis-associated metabolic encephalopathy. GCS 13. CT head negative for structural cause." },
                      ],
                    },
                  ]} criteriaDocState={criteriaDocState} openKey={openCriteriaKey} setOpenKey={setOpenCriteriaKey} customText={criteriaCustomText} setCustomText={setCriteriaCustomText} onDocument={documentCriterion} />
                )}
              </div>

              {/* ── Recommendation summary ── */}
              <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#111", fontWeight: 600, marginBottom: 8, lineHeight: 1.5 }}>
                Supporting evidence for inpatient status:
              </div>
              <SupportingEvidenceCard
                icon="💊"
                text="Vasopressor-dependent — Norepinephrine 0.08 mcg/kg/min active"
                sources={[
                  { label: "MAR", detail: "", color: "#5b21b6", bg: "#f5f3ff" },
                  { label: "Vitals · MAP 54", detail: "", color: "#c2410c", bg: "#fff7ed" },
                ]}
              />
              <LosAssessmentCard />
              <SupportingEvidenceCard
                icon="🫀"
                text="3 organ dysfunctions: renal · circulatory · CNS"
                sources={[
                  { label: "Lab · Cr 2.8", detail: "", color: "#0e7490", bg: "#ecfeff" },
                  { label: "Vitals · MAP 58", detail: "", color: "#c2410c", bg: "#fff7ed" },
                  { label: "Physician Note · GCS 13", detail: "", color: "#1e40af", bg: "#eff6ff" },
                ]}
              />

              <div style={{ marginTop: 12 }}>
                <button
                  onClick={() => {
                    // Reset CDI answers so physician always starts fresh on conversion
                    setAddendumState({ q1: null, q2: null, q3: null });
                    setComprehensiveNote(null);
                    setAiICDOverride(null);
                    setOrderPlanNotes([]);
                    setConverted(true);
                  }}
                  style={{
                    width: "100%", padding: "10px 0", background: "linear-gradient(180deg,#059669,#047857)",
                    color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 11,
                    fontWeight: 700, cursor: "pointer", letterSpacing: 0.3,
                  }}
                >✓ Convert to Inpatient</button>
              </div>
            </div>
          ) : (
            /* ── Note completion — all suggestions at once ── */
            <div>

              {/* ── DRG — compact: current + if-suspected-confirmed ── */}
              {(() => {
                const cur = currentDRG(answers);
                const susp = sdSuspectedDRG;
                const suspWt = parseFloat(susp?.wt) || 0;
                const curWt  = parseFloat(cur.wt) || 0;
                const showSusp = susp && suspWt > curWt && susp.drg !== cur.drg;
                return (
                  <div style={{ marginBottom: 10, display: "flex", gap: 6, alignItems: "stretch" }}>
                    {/* Current */}
                    <div style={{ flex: 1, border: "1px solid #e2e8f0", borderRadius: 3, padding: "7px 10px", background: "#f8fafc" }}>
                      <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 3 }}>
                        Current · {drgLoading ? "…" : realDRG ? "● Live" : "MS-DRG V43.1"}
                      </div>
                      {drgLoading ? (
                        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
                      ) : (
                        <>
                          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 20, fontWeight: 700, color: "#1e293b", lineHeight: 1 }}>{cur.drg}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#475569", marginTop: 2 }}>{cur.label}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#94a3b8" }}>wt {cur.wt}{realDRG?.gmlos ? ` · ${realDRG.gmlos}d` : ''}</div>
                        </>
                      )}
                    </div>
                    {/* Suspected confirmed */}
                    {showSusp && (
                      <div style={{ flex: 1, border: "1px dashed #fcd34d", borderRadius: 3, padding: "7px 10px", background: "#fffbeb" }}>
                        <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 3 }}>If suspected confirmed</div>
                        <div style={{ fontFamily: "'Courier New', monospace", fontSize: 20, fontWeight: 700, color: "#92400e", lineHeight: 1 }}>{susp.drg}</div>
                        <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#78350f", marginTop: 2 }}>{susp.label}</div>
                        <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#fcd34d" }}>wt {susp.wt}</div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div style={{ padding: "5px 10px", background: "#ecfdf5", border: "1px solid #6ee7b7", marginBottom: 10, display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 13 }}>✓</span>
                <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#065f46", fontWeight: 700 }}>Status converted</span>
              </div>

              <AllCDISuggestionsPanel
                cards={cdiCards}
                addendumState={renderedAddendumState}
                processingKeys={processingKeys}
                onApplyAddendum={applyAddendum}
                onNoteChange={(key, text) => {
                  // Live update: physician typing in Modify → update note blocks immediately
                  setAddendumState(prev => ({ ...prev, [key]: { text, status: 'pending' } }));
                }}
              />

              {diagAnswered === 3 && (
                <div style={{ marginTop: 10, padding: "10px 12px", background: "#ecfdf5", border: "1px solid #6ee7b7" }}>
                  <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>✓ Note complete — diagnoses documented</div>
                  <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#047857", lineHeight: 1.6 }}>
                    {`DRG ${currentDRG(answers).drg} · ${currentDRG(answers).label} · wt ${currentDRG(answers).wt}`}
                    {realDRG?.gmlos ? ` · GMLOS ${realDRG.gmlos}d` : ''}<br />
                    Proceed to ④ Morning Rounds →
                  </div>
                </div>
              )}

              {/* ── ICD-10 Summary + Orders — only after all CDI queries answered ── */}
              {diagAnswered === 3 && <><br/>{(() => {
                const flagMap = {};
                (realDRG?.dxFlags || []).forEach(f => { flagMap[f.code] = f; });

                // Use LLM-structured codes (aiICDOverride) when available — these have icdStatus from signal analysis
                // Fall back to deriveICDCodes when LLM hasn't run yet
                const principal = answersToICDs(answers, cdiAdjudications).principal;
                const allCodes = aiICDOverride
                  ? aiICDOverride.map(c => ({
                      code: c.code, desc: c.desc, type: c.ccMcc || '—',
                      source: c.source || 'CDI', documented: c.icdStatus === 'confirmed',
                      icdStatus: c.icdStatus || 'confirmed',
                      isPrincipal: c.code === principal,
                      evidence: c.evidence,
                    }))
                  : deriveICDCodes(answers, addendumState, cdiAdjudications).map(c => ({
                      ...c, isPrincipal: c.code === principal,
                    }));

                const confirmedCodes   = allCodes.filter(c => c.icdStatus === 'confirmed' || c.icdStatus === 'pending');
                const cdiSuspectedCodes = allCodes.filter(c => c.icdStatus === 'suspected');

                const docCount = confirmedCodes.filter(c => c.documented).length;
                const representedCodeSet = new Set(allCodes.map(c => normalizeIcdCode(c.code)));
                // Merge CDI-suspected codes into the suspected section alongside chart-suspected codes
                const allSuspectedCodes = [
                  ...cdiSuspectedCodes.map(c => ({
                    code: c.code, desc: c.desc, ccMcc: c.type,
                    evidence: `Physician notes: "${cdiAdjudications[getQueryKeyForCode(c.code)]?.text || addendumState[getQueryKeyForCode(c.code)]?.text || 'uncertain'}"`,
                    suspicion: 'possible', confirmOrder: 'Physician to re-assess and confirm or decline',
                  })),
                  ...sdSuspectedCodes.filter(s => !representedCodeSet.has(normalizeIcdCode(s.code))),
                ];
                return (
                  <div style={{ marginTop: 14, border: "1px solid #c4b5fd" }}>
                    <div style={{ padding: "6px 10px", background: "linear-gradient(180deg,#ede9fe,#ddd6fe)", borderBottom: "1px solid #c4b5fd", display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#5b21b6", textTransform: "uppercase", letterSpacing: 0.3 }}>
                        ICD-10 Summary
                      </span>
                      {icdGenerating && (
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
                      )}
                      <span style={{ marginLeft: "auto", fontFamily: "Courier New", fontSize: 8.5, color: realDRG ? "#059669" : "#888" }}>
                        {realDRG ? "● Live · MS-DRG V43.1" : "MS-DRG V43.1"}
                      </span>
                    </div>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "#f3f0ff" }}>
                          {["ICD-10", "Diagnosis", "CC/MCC", "Sequence", ""].map(h => (
                            <th key={h} style={{ padding: "3px 6px", textAlign: "left", borderBottom: "1px solid #e9d5ff", color: "#5b21b6", fontSize: 7.5, fontWeight: 700, fontFamily: "Tahoma", whiteSpace: "nowrap" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {confirmedCodes.map((c, ri) => {
                          const apiFlag = flagMap[stripDot(c.code)];
                          const sev = apiFlag?.severity && apiFlag.severity !== 'NEITHER'
                            ? apiFlag.severity : (c.type !== 'Principal' && c.type !== 'Secondary' ? c.type : '—');
                          return (
                            <tr key={c.code + ri} style={{
                              background: c.isPrincipal ? "#eff6ff" : c.documented ? "#f0fdf4" : "#fffbeb",
                              borderLeft: c.isPrincipal ? "3px solid #2563eb" : "3px solid transparent",
                            }}>
                              <td style={{ padding: "3px 6px", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: c.isPrincipal ? "#1e40af" : "#003366", borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>{c.code}</td>
                              <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8.5, color: "#333", borderBottom: "1px solid #f0eeff" }}>{c.desc}</td>
                              <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>
                                {sev && sev !== '—' && sev !== 'NEITHER' ? (
                                  <span style={{ background: sev === "MCC" ? "#fef2f2" : "#fff7ed", border: `1px solid ${sev === "MCC" ? "#fca5a5" : "#fed7aa"}`, color: sev === "MCC" ? "#cc0000" : "#cc6600", fontSize: 7.5, fontWeight: 700, padding: "0 4px", fontFamily: "Tahoma" }}>{sev}</span>
                                ) : <span style={{ color: "#94a3b8", fontSize: 8 }}>—</span>}
                              </td>
                              <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8, color: c.isPrincipal ? "#1e40af" : "#666", fontWeight: c.isPrincipal ? 700 : 400, borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>{c.source}</td>
                              <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #f0eeff", width: 22 }}>
                                {c.documented ? <span style={{ color: "#059669", fontWeight: 700, fontSize: 11 }}>✓</span> : <span style={{ color: "#d97706", fontSize: 11 }}>⏳</span>}
                              </td>
                            </tr>
                          );
                        })}

                        {/* ── Suspected codes section ── */}
                        {allSuspectedCodes.length > 0 && (
                          <tr>
                            <td colSpan={5} style={{ padding: "4px 6px 2px 6px", background: "#fffbeb", borderTop: "2px solid #fcd34d" }}>
                              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <span style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.4 }}>
                                  Suspected — based on physician documentation
                                </span>
                                {sdSuspectLoading && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b", animation: "pulse 0.8s infinite", display: "inline-block" }} />}
                                {sdSuspectedDRG && !sdSuspectLoading && allSuspectedCodes.length > 0 && (
                                  <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 7.5, color: "#92400e" }}>
                                    If confirmed → DRG <strong>{sdSuspectedDRG.drg}</strong> · wt {sdSuspectedDRG.wt}
                                  </span>
                                )}
                              </span>
                            </td>
                          </tr>
                        )}
                        {allSuspectedCodes.map((c, i) => (
                          <tr key={c.code + 'susp' + i} style={{ background: "#fffbeb" }}>
                            <td style={{ padding: "3px 6px", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#92400e", borderBottom: "1px solid #fef9c3", whiteSpace: "nowrap" }}>{c.code}</td>
                            <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8.5, color: "#333", borderBottom: "1px solid #fef9c3" }}>
                              <div>{c.desc}</div>
                              {c.evidence && <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#78350f", fontStyle: "italic", marginTop: 1 }}>{c.evidence}</div>}
                            </td>
                            <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #fef9c3", whiteSpace: "nowrap" }}>
                              {c.ccMcc && c.ccMcc !== '—' ? <span style={{ background: "#fff7ed", border: "1px solid #fed7aa", color: "#92400e", fontSize: 7.5, fontWeight: 700, padding: "0 4px", fontFamily: "Tahoma" }}>{c.ccMcc}</span> : <span style={{ color: "#94a3b8", fontSize: 8 }}>—</span>}
                            </td>
                            <td style={{ padding: "3px 6px", borderBottom: "1px solid #fef9c3" }}>
                              <span style={{ fontFamily: "Tahoma", fontSize: 7.5, background: "#fef9c3", color: "#92400e", border: "1px solid #fcd34d", padding: "1px 5px", borderRadius: 8, fontWeight: 600, whiteSpace: "nowrap" }}>
                                {c.suspicion === 'possible' ? '? Possible' : '⚑ Monitor'}
                              </span>
                            </td>
                            <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #fef9c3", width: 22 }}>
                              <span style={{ color: "#f59e0b", fontSize: 10 }}>?</span>
                            </td>
                          </tr>
                        ))}

                      </tbody>
                    </table>

                    {/* Confirm orders for suspected codes */}
                    {allSuspectedCodes.filter(c => c.confirmOrder).length > 0 && (
                      <div style={{ padding: "5px 10px 8px 10px", background: "#fffbeb", borderTop: "1px solid #fde68a" }}>
                        <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#92400e", fontWeight: 700, marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.3 }}>
                          Orders to confirm or rule out suspected diagnoses:
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          {allSuspectedCodes.filter(c => c.confirmOrder).map((c, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, padding: "4px 8px", background: "#fff", border: "1px solid #fcd34d", borderRadius: 3 }}>
                              <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#92400e", fontWeight: 700, flexShrink: 0 }}>{c.desc.split(' ').slice(0,3).join(' ')}</span>
                              <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555" }}>→ {c.confirmOrder}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ── Order Intelligence ── */}
              <OrderIntelligencePanel
                answers={answers}
                suspectedCodes={sdSuspectedCodes}
                onAddendum={appendOrderPlanNote}
              />
              </>}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Day 1 06:00 Agentic FHIR Sweep ─────────────────────────────────────────
function FHIRDay1Feed({ onComplete }) {
  const [visible, setVisible] = useState(0);
  const total = 10;
  useEffect(() => {
    if (visible < total) {
      const t = setTimeout(() => setVisible(v => v + 1), 400);
      return () => clearTimeout(t);
    } else {
      onComplete && onComplete();
    }
  }, [visible]);

  const resources = [
    { type: "Observation", code: "Lactate [Moles/vol] Blood — overnight repeat (LOINC 2524-7)", time: "05:10", value: "2.1 mmol/L (↓ from 3.8 at 17:50)", flag: "H", ai: "Lactate clearing — 50% drop since admission · R65.21 still active (vasopressor on) · Septic Shock documentation remains valid" },
    { type: "Observation", code: "Creatinine [Mass/vol] Serum — AM draw (LOINC 2160-0)", time: "05:15", value: "2.6 mg/dL (↓ from 2.9 at 18:00)", flag: "H", ai: "AKI improving — early Stage II→I transition · N17.9 still codeable · Document renal recovery trajectory in today's A&P" },
    { type: "DiagnosticReport", code: "Urine culture — FINALIZED (LOINC 630-4)", time: "04:47", value: "E. coli ESBL+ >100K CFU/mL · Sensitive: Meropenem", flag: "ABN", ai: "Culture finalized → CDI Q4 triggered · N39.0 (UTI source) + B96.20 (E. coli organism) now documentable · De-escalation to Meropenem warranted" },
    { type: "Observation", code: "pH + HCO3 [VBG] — overnight (LOINC 2746-6 + 1963-8)", time: "03:30", value: "pH 7.31 · HCO3 18 mEq/L · AG 15", flag: "L", ai: "Acidosis improving (pH 7.28→7.31, HCO3 16→18) · E87.2 (Metabolic Acidosis) still documentable as separate complication — CDI Q5 triggered" },
    { type: "Observation", code: "WBC [#/vol] Serum — AM (LOINC 6690-2)", time: "05:15", value: "14.2 K/µL (↓ from 18.4 on admit)", flag: "H", ai: "Leukocytosis resolving — antibiotic response · SIRS criterion improving · Document as part of clinical trajectory" },
    { type: "Observation", code: "Procalcitonin [Mass/vol] Serum — repeat (LOINC 75241-0)", time: "05:20", value: "5.2 ng/mL (↓ from 8.7 · still >2.0)", flag: "HH", ai: "PCT trending down 40% · Source control improving · Still elevated — bacterial sepsis ongoing · Supports continued IV antibiotics" },
    { type: "MedicationAdministration", code: "Vancomycin 1.5g IV — 2nd dose (RxNorm 11124)", time: "04:00", value: "Administered · Trough pending before 3rd dose", flag: "OK", ai: "2nd dose given on schedule · Vanco trough required — CKD adjustment in effect · AKI documentation supports renal dosing medical necessity" },
    { type: "Observation", code: "MAP [mmHg] non-invasive — AM check (LOINC 8478-0)", time: "05:45", value: "MAP 79 mmHg on Norepi 0.04 mcg/kg/min", flag: "OK", ai: "MAP target maintained on reduced vasopressor · Wean eligible if sustained × 2h · R65.21 still active — do NOT remove until vasopressor-free × 24h" },
    { type: "DiagnosticReport", code: "Blood cultures ×2 — 12h incubation check (LOINC 600-7)", time: "05:00", value: "No growth at 12h · Incubating — final at 120h", flag: "NG", ai: "No bacteremia at 12h · UTI most likely sole source · B96.20 organism code still applicable via urine culture — not blood Cx required" },
    { type: "Observation", code: "Temperature [°C] oral — AM vitals (LOINC 8310-5)", time: "06:00", value: "37.9°C (was 38.6°C on admission)", flag: "L", ai: "Defervescing · Antibiotic response documented · SIRS criterion trending toward resolution — note progression in A&P for medical necessity continuity" },
  ];

  const colorMap = { HH: "#cc0000", H: "#cc6600", L: "#0066cc", ABN: "#cc0000", NG: "#059669", OK: "#059669" };
  const typeBg = (t) => {
    if (t === "DiagnosticReport") return "#f0f4e0";
    if (t.startsWith("Medication")) return "#f0e8ff";
    return "#f0f4fb";
  };

  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ background: "linear-gradient(180deg,#1a3f6b,#0d2240)", border: "1px solid #4a90d9", padding: "6px 12px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#a8d4ff", fontSize: 9, fontFamily: "Tahoma", fontWeight: 700, background: "rgba(74,144,217,0.2)", border: "1px solid rgba(74,144,217,0.4)", padding: "1px 7px" }}>AGENT</span>
        <span style={{ color: "#fff", fontSize: 10, fontFamily: "Tahoma", fontWeight: 600 }}>Day 1 · 06:00 scheduled sweep — overnight labs + culture results incoming</span>
        <span style={{ color: "#7fb3e0", fontSize: 9, fontFamily: "Tahoma" }}>Querying Cerner CDR for delta resources since 18:30 · {visible}/{total} loaded</span>
        <span style={{ marginLeft: "auto", color: "#7fb3e0", fontSize: 9, fontFamily: "Tahoma" }}>
          {visible >= total ? "✓ Sweep complete — CDI gaps identified below" : "Scanning overnight results →"}
        </span>
        {visible < total && <span style={{ width: 8, height: 8, borderRadius: 4, background: "#4a90d9", animation: "pulse 1s infinite", flexShrink: 0 }} />}
      </div>

      <CernerSection title="FHIR R4 Day 1 Morning Sweep — 04/16/2026 · 06:00 · Auto-Scheduled by Docstribe Agent">
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8" }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
              {["Resource", "Clinical Code (FHIR)", "Time", "Value", "Flag", "Docstribe Agent Assessment"].map(h => (
                <th key={h} style={{ padding: "3px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {resources.slice(0, visible).map((r, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb", animation: i === visible - 1 ? "fadeIn 0.4s ease" : "none" }}>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec" }}>
                  <span style={{ background: typeBg(r.type), border: "1px solid #c8d4e0", padding: "1px 4px", fontSize: 8, fontWeight: 700, color: "#003366" }}>
                    {r.type.replace("DiagnosticReport", "DxReport").replace("MedicationAdministration", "MedAdmin")}
                  </span>
                </td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#333" }}>{r.code}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9.5 }}>{r.time}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 10, fontWeight: 600 }}>{r.value}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: colorMap[r.flag] || "#333", textAlign: "center" }}>{r.flag}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#5b21b6", fontStyle: "italic" }}>{r.ai}</td>
              </tr>
            ))}
            {visible < total && (
              <tr>
                <td colSpan={6} style={{ padding: "4px 8px", background: "#faf7ff", fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed" }}>
                  <span style={{ animation: "pulse 1s infinite", display: "inline-block" }}>●</span>
                  {" "} Fetching {total - visible} more overnight resources from Cerner FHIR R4 endpoint...
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {visible >= total && (
          <div style={{ marginTop: 8, padding: "6px 8px", background: "#faf7ff", border: "1px solid #c4b5fd", fontFamily: "Tahoma", fontSize: 9.5, color: "#5b21b6", lineHeight: 1.6 }}>
            <strong>Sweep complete.</strong> 2 new CDI gaps identified from overnight data:
            {" "}<span style={{ color: "#cc0000", fontWeight: 700 }}>Urine culture finalized → Q4 (UTI source + organism)</span> and
            {" "}<span style={{ color: "#d97706", fontWeight: 700 }}>overnight VBG → Q5 (Metabolic Acidosis)</span>.
            Rounding view loading below ↓
          </div>
        )}
      </CernerSection>
    </div>
  );
}

// ─── Morning Rounds CDI Panel — same format as Status Determination ───────────
function MorningCDISuggestionsPanel({ cards, cdiAnswers, adjudications = {}, processingKeys = {}, onApply }) {
  const [loading,     setLoading]    = useState(true);
  const [noteTexts,   setNoteTexts]  = useState({});
  const [reformatting,setReformatting]=useState({});
  const [modifying,   setModifying]  = useState(null);
  const [modifyText,  setModifyText] = useState('');
  const [dictating,   setDictating]  = useState(false);
  const [dictDone,    setDictDone]   = useState(false);

  useEffect(() => { batchGenerate(); }, []);

  const batchGenerate = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    let result = {};
    if (apiKey) {
      try {
        const summaries = cards.map(c => `Key:${c.key} Evidence:${c.evidence} Context:${c.gap}`).join('\n\n');
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `You are Docstribe. Patient Day 1: ${PATIENT_CONTEXT.split('\n').slice(0,4).join(' ')}\nFor each item, generate a concise progress note A&P sentence (1-2 sentences, include ICD-10 code where applicable). Return ONLY JSON: {"suggestions":[{"key":"q4","text":"..."},{"key":"q5","text":"..."},{"key":"q6","text":"..."}]}` },
              { role: 'user', content: summaries },
            ],
            temperature: 0.15, max_tokens: 350,
            response_format: { type: "json_object" },
          }),
        });
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        (parsed.suggestions || []).forEach(s => { result[s.key] = s.text; });
      } catch {}
    }
    cards.forEach(c => { if (!result[c.key]) result[c.key] = c.noteLines[0]; });
    setNoteTexts(result);
    setLoading(false);
  };

  const applyModification = async (key) => {
    const input = modifyText.trim();
    if (!input) return;
    setModifying(null); setDictDone(false); setModifyText('');
    setReformatting(prev => ({ ...prev, [key]: true }));
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    let formatted = input;
    if (apiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: `Clinical documentation. Current note: "${noteTexts[key] || ''}". Rewrite as 1-2 clinical sentences reflecting physician modification. Include ICD-10 if indicated. Return ONLY the new text.` },
              { role: 'user', content: `Physician says: "${input}"` },
            ],
            temperature: 0.2, max_tokens: 120,
          }),
        });
        const data = await res.json();
        formatted = data.choices[0].message.content.trim();
      } catch {}
    }
    setNoteTexts(prev => ({ ...prev, [key]: formatted }));
    setReformatting(prev => ({ ...prev, [key]: false }));
  };

  const startDictate = (key) => {
    setDictating(true); setDictDone(false);
    const ex = { q4: "yes confirmed uti as sepsis source, e coli, starting meropenem", q5: "yes metabolic acidosis confirmed, ph was low, improving with resuscitation", q6: "vasopressor weaning nicely, map holding, continue protocol" };
    setTimeout(() => { setDictating(false); setDictDone(true); setModifyText(ex[key] || ''); }, 2200);
  };

  if (loading) return (
    <div>
      <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#888", marginBottom: 8 }}>Preparing documentation from overnight results…</div>
      {cards.map(c => (
        <div key={c.key} style={{ border: "1px solid #e5e7eb", borderRadius: 3, marginBottom: 7, overflow: "hidden" }}>
          <div style={{ padding: "6px 10px", background: "#f8fafc", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
            <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed" }}>{c.add} — preparing…</span>
          </div>
          <div style={{ padding: "8px 10px" }}><div style={{ height: 28, background: "#f1f5f9", borderRadius: 2 }} /></div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      {cards.map(card => {
        const noteText   = noteTexts[card.key] || card.noteLines[0];
        const isLLM      = processingKeys[card.key];
        const isRefmt    = reformatting[card.key];
        const ans        = cdiAnswers[card.key];
        const responseAdj = getAnswerAdjudication(card.key, cdiAnswers, adjudications);
        const responseStatus = responseAdj.intent;
        const responseText = responseAdj.text || stripAnswerPrefix(ans);
        const isResponded = responseStatus !== 'pending';
        const isModOpen  = modifying === card.key;

        if (isResponded) return (
          <div key={card.key} style={{
            padding: "7px 10px",
            marginBottom: 7,
            background: responseStatus === 'confirmed' ? "#f0fdf4" : responseStatus === 'suspected' ? "#fffbeb" : "#f8fafc",
            border: `1px solid ${responseStatus === 'confirmed' ? "#6ee7b7" : responseStatus === 'suspected' ? "#fcd34d" : "#e2e8f0"}`,
            borderRadius: 3,
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
          }}>
            <span style={{ fontSize: 13 }}>{responseStatus === 'confirmed' ? '✓' : responseStatus === 'suspected' ? '?' : '–'}</span>
            <div style={{ flex: 1 }}>
              <div style={{
                fontFamily: "Tahoma",
                fontSize: 9,
                fontWeight: 700,
                color: responseStatus === 'confirmed' ? "#065f46" : responseStatus === 'suspected' ? "#92400e" : "#64748b",
              }}>{card.add}</div>
              <div style={{
                fontFamily: "Tahoma",
                fontSize: 9,
                color: responseStatus === 'confirmed' ? "#065f46" : responseStatus === 'suspected' ? "#92400e" : "#64748b",
                lineHeight: 1.55,
                marginTop: 2,
              }}>{responseText || 'Declined'}</div>
            </div>
            <span style={{
              fontFamily: "Tahoma",
              fontSize: 8,
              color: responseStatus === 'confirmed' ? "#059669" : responseStatus === 'suspected' ? "#d97706" : "#94a3b8",
              fontWeight: 700,
            }}>
              {responseStatus === 'confirmed' ? 'In note' : responseStatus === 'suspected' ? 'Suspected' : 'Declined'}
            </span>
          </div>
        );

        return (
          <div key={card.key} style={{ border: "1px solid #e2e8f0", background: "#fff", marginBottom: 10, borderRadius: 3, overflow: "hidden" }}>
            <div style={{ padding: "6px 10px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontWeight: 700, marginBottom: 3 }}>📡 {card.evidence}</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#374151", lineHeight: 1.55 }}>{card.gap}</div>
            </div>
            <div style={{ padding: "9px 10px" }}>
              {(isLLM || isRefmt) ? (
                <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 0" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5b21b6", animation: "pulse 0.8s infinite", display: "inline-block" }} />
                  <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#5b21b6" }}>{isLLM ? "Reading your response…" : "Updating note text…"}</span>
                </div>
              ) : (
                <>
                  <textarea value={noteText} onChange={e => setNoteTexts(prev => ({ ...prev, [card.key]: e.target.value }))}
                    style={{ width: "100%", height: 58, fontFamily: "Tahoma", fontSize: 10, padding: "6px 8px", border: "1px solid #c4b5fd", background: "#faf5ff", resize: "vertical", boxSizing: "border-box", color: "#1e1b4b", lineHeight: 1.65, marginBottom: 8 }} />

                  {isModOpen && (
                    <div style={{ marginBottom: 8, border: "1px solid #c4b5fd", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ padding: "4px 9px", background: "linear-gradient(135deg,#6d28d9,#4c1d95)", display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#fff", fontWeight: 600 }}>Docstribe</span>
                        <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.7)" }}>— speak or type your change</span>
                        <button onClick={() => { setModifying(null); setDictDone(false); setModifyText(''); }} style={{ marginLeft: "auto", padding: "1px 6px", background: "rgba(255,255,255,0.15)", color: "#fff", border: "none", cursor: "pointer", borderRadius: 2, fontSize: 8, fontFamily: "Tahoma" }}>✕</button>
                      </div>
                      <div style={{ padding: "7px 9px", background: "#faf5ff" }}>
                        {!dictating && !dictDone && (
                          <div style={{ display: "flex", gap: 6 }}>
                            <button onClick={() => startDictate(card.key)} style={{ flex: 1, padding: "7px 0", background: "linear-gradient(135deg,#6d28d9,#4c1d95)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10, fontWeight: 600, cursor: "pointer", borderRadius: 2 }}>🎤 Speak</button>
                            <button onClick={() => setDictDone(true)} style={{ flex: 1, padding: "7px 0", background: "#fff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 10, fontWeight: 600, cursor: "pointer", borderRadius: 2 }}>✏ Type</button>
                          </div>
                        )}
                        {dictating && <div style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 9, height: 9, borderRadius: "50%", background: "#cc0000", animation: "pulse 0.6s infinite", display: "inline-block" }} /><span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#cc0000", fontWeight: 600 }}>Listening…</span></div>}
                        {dictDone && (
                          <>
                            <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#5b21b6", marginBottom: 4 }}>Transcribed — click Update:</div>
                            <textarea value={modifyText} onChange={e => setModifyText(e.target.value)}
                              style={{ width: "100%", height: 44, fontFamily: "Tahoma", fontSize: 9.5, padding: "4px 7px", border: "1px solid #a78bfa", resize: "none", boxSizing: "border-box", marginBottom: 6 }} />
                            <div style={{ display: "flex", gap: 5 }}>
                              <button onClick={() => applyModification(card.key)} style={{ padding: "5px 12px", background: "linear-gradient(180deg,#059669,#047857)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 2, fontWeight: 600 }}>Update note text</button>
                              <button onClick={() => { setDictDone(false); setModifyText(''); startDictate(card.key); }} style={{ padding: "5px 9px", background: "#fff", color: "#5b21b6", border: "1px solid #a78bfa", fontFamily: "Tahoma", fontSize: 9, cursor: "pointer", borderRadius: 2 }}>Re-record</button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 7 }}>
                    <button onClick={() => onApply(card.key, noteText)} style={{ flex: 1, padding: "8px 0", background: "linear-gradient(180deg,#059669,#047857)", color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10.5, fontWeight: 700, cursor: "pointer", borderRadius: 3 }}>✓ Add to note</button>
                    {!isModOpen && <button onClick={() => { setModifying(card.key); setModifyText(''); setDictDone(false); }} style={{ padding: "8px 12px", background: "#f5f3ff", color: "#5b21b6", border: "1px solid #c4b5fd", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 600, cursor: "pointer", borderRadius: 3 }}>✏/🎤 Modify</button>}
                    <button onClick={() => onApply(card.key, 'not applicable')} style={{ padding: "8px 10px", background: "#fff", color: "#9ca3af", border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 9.5, cursor: "pointer", borderRadius: 3 }}>Skip</button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── STEP 4: Day 1 Rounds + CDI Gaps ─────────────────────────────────────────
function DailyRoundsContent({ globalAnswers, setGlobalAnswers, mrCdiAnswers = {}, setMrCdiAnswers, cdiAdjudications = {}, setCdiAdjudications }) {
  // cdiAnswers now lives at App level — survives sidebar navigation
  const cdiAnswers = mrCdiAnswers;
  const [fhirDone, setFhirDone] = useState(false);
  const [expandedEvidence, setExpandedEvidence] = useState({});
  const [mrProcessingKeys, setMrProcessingKeys] = useState({});
  // Live DRG from grouper API — updates as physician adds morning CDI responses
  const [mrRealDRG,      setMrRealDRG]      = useState(null);
  const [mrDrgLoading,   setMrDrgLoading]   = useState(false);
  // Suspected codes — AI-extracted from physician note text
  const [suspectedCodes,  setSuspectedCodes]  = useState([]);
  const [suspectedDRG,    setSuspectedDRG]    = useState(null);
  const [suspectLoading,  setSuspectLoading]  = useState(false);

  const ga = globalAnswers || {};
  const allAnswers = { ...ga, ...cdiAnswers };

  // Call DRG API whenever morning rounds answers change
  useEffect(() => {
    setMrDrgLoading(true);
    callDRGAPI(allAnswers, null, cdiAdjudications).then(r => {
      if (r) setMrRealDRG(apiToDRGDisplay(r));
      setMrDrgLoading(false);
    });
  }, [JSON.stringify(cdiAnswers), JSON.stringify(ga), JSON.stringify(cdiAdjudications)]);

  // Extract suspected diagnoses from physician note text using AI
  useEffect(() => {
    if (!fhirDone) return;
    extractSuspectedCodes();
  }, [fhirDone, JSON.stringify(allAnswers)]);

  const extractSuspectedCodes = async () => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey) {
      // Fallback suspicions based on chart data
      setSuspectedCodes(FALLBACK_SUSPECTED);
      callDRGAPI({ ...allAnswers, q_susp1: 'J189 pneumonia', q_susp2: 'A419 sepsis' }, null, cdiAdjudications)
        .then(r => { if (r) setSuspectedDRG(apiToDRGDisplay(r)); });
      return;
    }
    setSuspectLoading(true);
    // Build note context from physician responses
    const noteContext = Object.entries(allAnswers)
      .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : ''}`)
      .filter(s => s.includes('–') || s.includes('confirmed') || s.includes('possible') || s.includes('monitoring'))
      .join('\n');

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: `You are a clinical coding specialist. Analyze the physician's documented note and chart findings to identify SUSPECTED (not yet confirmed) diagnoses — things the physician is monitoring, considering, or has noted as "possible"/"likely".

Patient Day 1 context:
${PATIENT_CONTEXT}
Chart findings: CT shows bibasilar infiltrates (possible CAP), Vancomycin trough 22.4 (supratherapeutic), VBG acidosis improving.
Physician responses: ${noteContext || 'Monitoring vasopressor wean, UTI confirmed, metabolic acidosis resolving.'}

Return ONLY JSON:
{"suspected":[
  {"code":"J189","desc":"Community-acquired Pneumonia","ccMcc":"MCC","evidence":"Bibasilar infiltrates on CT","suspicion":"possible","confirmOrder":"Repeat CXR + sputum culture"},
  ...
]}
Maximum 3 suspected codes. Only include clinically justified suspicions.` },
            { role: 'user', content: 'Extract suspected diagnoses from the clinical picture.' },
          ],
          temperature: 0.2, max_tokens: 400,
          response_format: { type: "json_object" },
        }),
      });
      const data = await res.json();
      const parsed = JSON.parse(data.choices[0].message.content);
      const suspects = parsed.suspected || [];
      setSuspectedCodes(suspects);

      // Calculate DRG if suspected codes were all confirmed
      if (suspects.length > 0) {
        const { principal, secondary } = answersToICDs(allAnswers, cdiAdjudications);
        const withSuspects = {
          ...allAnswers,
          ...Object.fromEntries(suspects.map((s, i) => [`susp_${i}`, `${s.code} confirmed`])),
        };
        // Build code list with suspects as additional secondaries
        const suspectCodes = suspects.map(s => s.code);
        const extendedSecondary = [...secondary, ...suspectCodes].filter(Boolean);
        try {
          const drgRes = await fetch(DRG_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              principal_diagnosis: stripDot(principal),
              secondary_diagnoses: extendedSecondary.map(c => ({ code: stripDot(c), poa: 'Y' })),
              procedures: [], age_years: 68, sex: 'M', discharge_status: '01',
            }),
          });
          if (drgRes.ok) setSuspectedDRG(apiToDRGDisplay(await drgRes.json()));
        } catch {}
      }
    } catch {
      setSuspectedCodes(FALLBACK_SUSPECTED);
    }
    setSuspectLoading(false);
  };

  const FALLBACK_SUSPECTED = [
    { code: "J189",  desc: "Community-acquired Pneumonia",  ccMcc: "MCC", evidence: "Bibasilar infiltrates on CT chest", suspicion: "possible", confirmOrder: "Repeat CXR + sputum culture" },
    { code: "Y395",  desc: "Vancomycin nephrotoxicity risk", ccMcc: "—",  evidence: "Trough 22.4 µg/mL (supratherapeutic) + AKI Stage II", suspicion: "monitor", confirmOrder: "Renal function panel + trough levels" },
  ];
  const toggleEvidence = (key) => setExpandedEvidence(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    const t = setTimeout(() => setFhirDone(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const recordCdiAnswer = (key, val) => {
    setMrCdiAnswers && setMrCdiAnswers(p => ({ ...p, [key]: val }));
    setGlobalAnswers && setGlobalAnswers(prev => ({ ...prev, [key]: val }));
  };

  // Morning rounds uses the same canonical LLM adjudication object as admission CDI.
  const applyMrAddendum = async (key, text) => {
    if (!text || text === 'not applicable') {
      const adjudication = buildFallbackAdjudication(key, text || 'not applicable');
      recordCdiAnswer(key, buildStoredAnswer(adjudication));
      setCdiAdjudications && setCdiAdjudications(prev => ({ ...prev, [key]: adjudication }));
      return;
    }
    setMrProcessingKeys(prev => ({ ...prev, [key]: true }));
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const adjudication = await adjudicateCdiInput({ apiKey, key, text });
    const storedAnswer = buildStoredAnswer(adjudication);
    recordCdiAnswer(key, storedAnswer);
    setCdiAdjudications && setCdiAdjudications(prev => ({ ...prev, [key]: adjudication }));
    setMrProcessingKeys(prev => ({ ...prev, [key]: false }));
  };

  // Morning CDI cards — evidence-first, non-prescriptive format matching Status Determination
  // Morning Rounds: 1 CDI prompt only — the genuinely new overnight finding (culture result)
  // Status Determination already covers 3 (Septic Shock, AKI, Encephalopathy)
  // Total across encounter: 4 maximum
  const cdiGaps = [
    {
      key: "q4",
      add: "Infection source + Organism",
      evidence: "Urine Cx FINALIZED · E. coli ESBL+ >100K CFU/mL · Meropenem: Sensitive",
      gap: "Overnight culture confirmed E. coli ESBL+ as the sepsis source. Documenting UTI (N39.0) as the primary source and the organism (B96.20) completes the infection picture and supports the antibiotic de-escalation to Meropenem.",
      noteLines: ["UTI (N39.0) — confirmed primary sepsis source. Urine culture: E. coli ESBL+ (B96.20) >100K CFU/mL. Antibiotics de-escalated to Meropenem per sensitivity results."],
    },
  ];

  // Orders Intelligence — each order has a FHIR result and AI-surfaced documentation gap
  const ordersData = [
    // Labs
    { cat: "Lab",       order: "Lactate repeat (LOINC 2524-7)",          fhir: "Observation",     ordered: "17:50", resulted: "17:50", value: "3.8 mmol/L", trend: "↓ from 4.2",          flag: "H",     ai: "Trending down 9.5% — still >2 mmol/L; Septic Shock (R65.21) criteria persist",                       gap: "Document lactate trend in A&P — confirms ongoing vasopressor need",             gapLevel: "amber", cdi: null },
    { cat: "Lab",       order: "Creatinine repeat (LOINC 2160-0)",        fhir: "Observation",     ordered: "17:00", resulted: "05:10", value: "2.5 mg/dL",  trend: "↓ from 2.8 (baseline 1.4)", flag: "H", ai: "AKI Stage II showing early recovery — Cr trending toward baseline",                                    gap: "Document AKI recovery trend — N17.9 resolving, update POA status",              gapLevel: "amber", cdi: null },
    { cat: "Lab",       order: "VBG overnight (LOINC 2744-1)",            fhir: "Observation",     ordered: "21:30", resulted: "03:30", value: "pH 7.28 · HCO3 16 · AG 18", trend: null, flag: "ABN", ai: "Anion gap metabolic acidosis — lactic origin in setting of septic shock",                            gap: "⚠ Document Metabolic Acidosis (E87.2) — codeable CC, adds DRG weight",          gapLevel: "red",   cdi: "CDI Q5" },
    { cat: "Lab",       order: "WBC (LOINC 6690-2)",                      fhir: "Observation",     ordered: "16:47", resulted: "17:02", value: "14.2 K/µL",  trend: "↓ from 18.4",         flag: "H",     ai: "WBC responding to antibiotics — downtrending, infection controlled",                                   gap: "Document antibiotic response in progress note",                                 gapLevel: "info",  cdi: null },
    { cat: "Lab",       order: "Procalcitonin (LOINC 75241-0)",           fhir: "Observation",     ordered: "17:10", resulted: "05:20", value: "5.2 ng/mL",  trend: "↓ 40% from 8.7",      flag: "H",     ai: "40% reduction — antibiotic efficacy confirmed per IDSA PCT guidance",                                  gap: "✓ Antibiotic response documented — no gap",                                     gapLevel: "none",  cdi: null },
    { cat: "Lab",       order: "Vancomycin Trough (LOINC 4086-4)",        fhir: "Observation",     ordered: "20:00", resulted: "04:15", value: "22.4 µg/mL", trend: null,                   flag: "H",     ai: "Trough supratherapeutic — AKI altering pharmacokinetics, nephrotoxicity risk",                         gap: "⚠ Document renal dose adjustment — AKI impacting Vancomycin clearance",         gapLevel: "red",   cdi: null },
    // Cultures
    { cat: "Culture",   order: "Urine Culture (LOINC 630-4)",             fhir: "DiagnosticReport", ordered: "16:52", resulted: "04:47", value: "E. coli ESBL+ >100K CFU/mL", trend: "Meropenem: S", flag: "FINAL", ai: "Sepsis source confirmed — ESBL+ organism; de-escalate to Meropenem",                    gap: "🚨 Document UTI (N39.0) + E. coli ESBL+ (B96.20) as sepsis source",             gapLevel: "red",   cdi: "CDI Q4" },
    { cat: "Culture",   order: "Blood Cultures × 2",                      fhir: "DiagnosticReport", ordered: "16:52", resulted: "24h",   value: "No growth at 24h",           trend: null,           flag: "FINAL", ai: "Bacteremia ruled out — reduces multi-drug resistant organism risk",              gap: "Document blood Cx negativity in A&P — supports UTI-only source",               gapLevel: "info",  cdi: null },
    // Imaging
    { cat: "Imaging",   order: "CT Chest/Abd/Pelvis (CPT 74178)",         fhir: "DiagnosticReport", ordered: "16:50", resulted: "17:45", value: "Bibasilar infiltrates · No abscess", trend: null, flag: "ABN", ai: "Infiltrates support CAP (J18.9) as co-source — dual source sepsis (UTI + PNA)", gap: "⚠ Consider J18.9 CAP as contributing source — confirm with physician",            gapLevel: "amber", cdi: null },
    // Medications / Procedures
    { cat: "Medication", order: "Norepinephrine gtt",                     fhir: "MedAdmin",        ordered: "19:30", resulted: "ongoing", value: "0.08 → 0.04 mcg/kg/min", trend: "MAP 79 mmHg", flag: "—", ai: "Vasopressor wean underway — MAP sustained ≥65; wean protocol eligible",                           gap: "Document vasopressor wean with MAP response in A&P",                            gapLevel: "amber", cdi: null },
    { cat: "Medication", order: "Vancomycin 1.5g IV + Pip/Tazo 2.25g",   fhir: "MedAdmin",        ordered: "17:08", resulted: "17:08", value: "Both administered",          trend: "CKD dose-adj.", flag: "—", ai: "Broad-spectrum coverage initiated — de-escalation indicated once culture confirmed",                  gap: "⚠ Document antibiotic rationale — supports IP medical necessity",               gapLevel: "amber", cdi: null },
    { cat: "Procedure",  order: "IVF 30 mL/kg NS bolus (SNOMED 230117007)", fhir: "Procedure",    ordered: "17:10", resulted: "17:50", value: "2,100 mL — complete",        trend: "UO: 15→82 mL/hr", flag: "—", ai: "SEP-1 3h element #4 complete — UO response confirms fluid responsiveness",                      gap: "Document IVF response + UO improvement — SEP-1 bundle closure",                 gapLevel: "info",  cdi: null },
  ];

  const pendingOrders = [
    { text: "Document ESBL+ UTI as sepsis source in A&P — clinical basis for antibiotic de-escalation to Meropenem", urgent: true,
      source: "DxReport · Urine Cx FINALIZED 04:47 · E. coli ESBL+ >100K CFU/mL · Meropenem sensitive",
      resolvedBy: "q4", resolvedLabel: "CDI Q4 — N39.0 + B96.20" },
    { text: "SEP-1 6h bundle: volume reassessment documentation — element still open", urgent: true,
      source: "Observation · CVP 10 mmHg (18:25) + MAP 79 (05:45) · SEP-1 6h clock expired",
      resolvedBy: null },
    { text: "Document Metabolic Acidosis (E87.2) as AKI complication — VBG pH 7.31, HCO3 18, AG 15", urgent: false,
      source: "Observation · VBG overnight 03:30 · pH 7.31 · HCO3 18 · Anion Gap 15 — improving but codeable",
      resolvedBy: "q5", resolvedLabel: "CDI Q5 — E87.2" },
    { text: "Procalcitonin repeat — due at 17:10 (24h from admission value)", urgent: false,
      source: "Observation · PCT 5.2 ng/mL ↓ 40% from 8.7 (05:20) · Repeat per sepsis protocol",
      resolvedBy: null },
    { text: "Continue vasopressor wean if MAP ≥65 sustained × 2h — document in A&P", urgent: false,
      source: "Observation · Norepi 0.04 mcg/kg/min · MAP 79 (05:45) · Wean protocol eligible",
      resolvedBy: null },
  ];

  const correlations = [
    { order: "Norepinephrine gtt — active", dx: "Septic Shock (R65.21)", sev: "MCC", action: "Add to today's A&P (ongoing)", actionColor: "#cc0000", done: false },
    { order: "Pip/Tazo renally dosed", dx: "AKI — dose-adjusted (N17.9)", sev: "CC", action: "✓ In H&P + CDI Q2 answered", actionColor: "#059669", done: true },
    { order: "Insulin SSI q6h", dx: "T2DM w/ hyperglycemia (E11.65)", sev: "CC", action: "✓ In H&P — complete", actionColor: "#059669", done: true },
    { order: "Urine Cx: E. coli ESBL+", dx: "UTI source (N39.0) + Organism (B96.20)", sev: "—", action: "Add to A&P → CDI Q4 above", actionColor: "#d97706", done: false },
    { order: "VBG: pH 7.28, HCO3 16", dx: "Metabolic Acidosis (E87.2)", sev: "CC", action: "Add to A&P → CDI Q5 above", actionColor: "#d97706", done: false },
    { order: "Strict I&O + daily weights", dx: "Fluid management — medical necessity", sev: "—", action: "✓ Nursing documentation", actionColor: "#059669", done: true },
  ];

  const overnightCards = [
    {
      key: "q4",
      finding: "Urine culture finalized: E. coli ESBL+ >100K CFU/mL · Meropenem: Sensitive",
      question: "Your note doesn't name the sepsis source yet. Culture confirms UTI (N39.0) + E. coli ESBL+ (B96.20). Add to today's progress note?",
      evidence: {
        source: "Urine Culture (LOINC 630-4) — Finalized 04:47",
        rows: [
          { label: "Organism",      value: "E. coli — ESBL Producer",             flag: null },
          { label: "Colony count",  value: ">100,000 CFU/mL",                      flag: null },
          { label: "Meropenem",     value: "Sensitive  (MIC ≤1)  ← de-escalate",   flag: "S" },
          { label: "Pip/Tazo",      value: "Resistant  — discontinue",              flag: "R" },
          { label: "Ceftriaxone",   value: "Resistant",                             flag: "R" },
          { label: "Ciprofloxacin", value: "Resistant",                             flag: "R" },
        ],
        clinical: "Sepsis source confirmed as UTI. ESBL organism — de-escalation from Pip/Tazo to Meropenem is indicated per sensitivity results.",
        codes: "N39.0 (UTI — sepsis source)  ·  B96.20 (E. coli — causative organism)",
      },
      yesLabel: "Add to progress note",
      noLabel: "Skip",
      onYes: () => recordCdiAnswer('q4', "UTI (N39.0) — primary sepsis source confirmed. E. coli ESBL+ (B96.20) >100K CFU/mL. Meropenem started per sensitivity."),
      onNo:  () => recordCdiAnswer('q4', "No — declined"),
    },
    {
      key: "q5",
      finding: "Overnight VBG: pH 7.28 · HCO3 16 mEq/L · Anion gap 18",
      question: "Metabolic Acidosis (E87.2) — overnight VBG shows anion gap acidosis from septic shock. Not yet in your note. Add to progress note?",
      evidence: {
        source: "VBG (LOINC 2744-1) — Resulted 03:30",
        rows: [
          { label: "pH",           value: "7.28   (ref 7.35–7.45)  ← acidotic",     flag: "L" },
          { label: "HCO3",         value: "16 mEq/L  (ref 22–28)  ← low",           flag: "L" },
          { label: "pCO2",         value: "38 mmHg  — appropriate compensation",     flag: null },
          { label: "Anion gap",    value: "18 mEq/L  (ref <12)  ← elevated AGMA",   flag: "H" },
          { label: "Lactate",      value: "4.2 → 2.1 mmol/L  — improving ↓",        flag: null },
        ],
        clinical: "Anion-gap metabolic acidosis with lactic origin — complication of septic shock. Trending toward correction with IVF resuscitation.",
        codes: "E87.2 (Metabolic Acidosis) — codeable as CC in DRG grouping",
      },
      yesLabel: "Add to progress note",
      noLabel: "Skip",
      onYes: () => recordCdiAnswer('q5', "E87.2 Metabolic Acidosis — anion gap acidosis, lactic origin. pH 7.28, HCO3 16, AG 18. Improving with resuscitation."),
      onNo:  () => recordCdiAnswer('q5', "No — pH abnormality transient, not documenting separately"),
    },
    {
      key: "q6",
      finding: "Norepinephrine weaned to 0.04 mcg/kg/min · MAP 79 mmHg sustained ×2h",
      question: "Vasopressor wean with sustained hemodynamic response — clinical progress not yet documented. Add to progress note?",
      evidence: {
        source: "MAR + Nursing Flowsheet — 05:45",
        rows: [
          { label: "Admit (19:30)",   value: "0.08 mcg/kg/min  ·  MAP 54 mmHg",     flag: null },
          { label: "Overnight (23:00)", value: "0.06 mcg/kg/min  ·  MAP 68 mmHg ↑", flag: null },
          { label: "Morning (05:45)", value: "0.04 mcg/kg/min  ·  MAP 79 mmHg ↑",   flag: "S" },
          { label: "Wean",           value: "50% dose reduction  — hemodynamic response confirmed", flag: null },
        ],
        clinical: "Vasopressor wean in progress. MAP ≥65 sustained × 2h — wean protocol eligible. R65.21 (Septic Shock) remains active while any vasopressor is running; remove only when vasopressor-free × 24h.",
        codes: "R65.21 (Septic Shock) — still active; wean trajectory supports ongoing documentation",
      },
      yesLabel: "Add to progress note",
      noLabel: "Skip",
      onYes: () => recordCdiAnswer('q6', "Vasopressor wean documented — Norepinephrine 0.04 mcg/kg/min, MAP 79"),
      onNo:  () => recordCdiAnswer('q6', "No — skipped"),
    },
  ];
  // overnightAnswered counts from cdiGaps (the new format), not the old overnightCards
  const overnightAnswered = cdiGaps.filter(c => cdiAnswers[c.key]).length;

  // ── Build the living progress note ────────────────────────────────────────
  // ga + allAnswers already defined above
  const q4Adj = getAnswerAdjudication('q4', allAnswers, cdiAdjudications);
  const q5Adj = getAnswerAdjudication('q5', allAnswers, cdiAdjudications);
  const q6Adj = getAnswerAdjudication('q6', allAnswers, cdiAdjudications);
  const q4Status = q4Adj.intent;
  const q5Status = q5Adj.intent;
  const q6Status = q6Adj.intent;
  const q4Yes = q4Status === 'confirmed';
  const q5Yes = q5Status === 'confirmed';
  const q6Yes = q6Status === 'confirmed';
  const q4Clarified = q4Status === 'suspected';
  const q5Clarified = q5Status === 'suspected';
  const q6Clarified = q6Status === 'suspected';
  const day1Codes = deriveICDCodes(allAnswers, {}, cdiAdjudications);
  const confirmedDay1Codes = day1Codes.filter(c => c.documented);
  const cdiSuspectedDay1Codes = day1Codes.filter(c => c.icdStatus === 'suspected');
  const representedDay1Codes = new Set(day1Codes.map(c => normalizeIcdCode(c.code)));
  const allDay1SuspectedCodes = [
    ...cdiSuspectedDay1Codes.map(c => ({
      code: c.code,
      desc: c.desc,
      ccMcc: c.type,
      evidence: `Physician notes: "${cdiAdjudications[getQueryKeyForCode(c.code)]?.text || stripAnswerPrefix(allAnswers[getQueryKeyForCode(c.code)]) || 'uncertain'}"`,
      suspicion: 'possible',
      confirmOrder: 'Physician to re-assess and confirm or decline',
    })),
    ...suspectedCodes.filter(c => !representedDay1Codes.has(normalizeIcdCode(c.code))),
  ];

  const progressNoteBlocks = [
    {
      id: "header",
      lines: [
        "PROGRESS NOTE — DAY 1",
        "04/16/2026 08:15  ·  Patel, Anil MD  ·  4W-412 Bed A",
      ],
      style: "meta",
    },
    {
      id: "subj",
      lines: [
        "SUBJECTIVE",
        "Patient reports feeling less confused overnight. Fevers have resolved.",
        "Still fatigued. Tolerating sips of clear liquids. No new complaints.",
      ],
      style: "section2",
    },
    {
      id: "obj",
      lines: [
        "OBJECTIVE",
        "T 37.9°C  HR 94  BP 118/72  MAP 79  RR 18  SpO₂ 96% on 1L NC",
        "Norepinephrine 0.04 mcg/kg/min (weaned from 0.08 overnight).",
        "Overnight labs: Lactate 2.1 ↓  Creatinine 2.6 ↓  WBC 14.2 ↓",
        "VBG: pH 7.31  HCO₃ 18  — improving. Urine output 55 mL/hr.",
      ],
      style: "section2",
    },
    {
      id: "ap",
      lines: [
        "ASSESSMENT & PLAN",
        "",
        q4Yes
          ? "1. Septic Shock (R65.21) — improving hemodynamically. Source confirmed: UTI (N39.0) — E. coli ESBL+ (B96.20) >100K CFU/mL on urine culture. De-escalating antibiotics from Pip/Tazo to Meropenem per sensitivity results. Continue vasopressor wean."
          : "1. Septic Shock — improving hemodynamically. Vasopressor wean ongoing (Norepi 0.04 mcg/kg/min). Infection source pending culture finalization.",
        "",
        "2. AKI Stage II (N17.9) — creatinine trending down (2.8 → 2.6). Continuing close monitoring, renal-dosed antibiotics. Urine output improving.",
        "",
        q5Yes
          ? "3. Metabolic Acidosis (E87.2) — anion-gap acidosis improving with resuscitation. pH 7.28 → 7.31, HCO₃ 16 → 18. Lactate 4.2 → 2.1. No specific intervention beyond ongoing treatment."
          : "3. Metabolic derangements — pH and lactate improving with resuscitation. VBG trending toward normal. Monitoring.",
        "",
        q6Yes
          ? "4. Vasopressor wean — Norepinephrine reduced to 0.04 mcg/kg/min. MAP 79 sustained × 2h. Continue wean per protocol; target vasopressor-free in 12–24h."
          : "4. Hemodynamic stability — MAP 79 on reduced vasopressor support. Plan to continue wean per protocol.",
        "",
        "5. Hyperglycemia / T2DM — glucose 180 this AM. Insulin sliding scale continued.",
        "",
        "6. Disposition — continue ICU-level monitoring. Anticipate step-down in 24–48h if vasopressor-free and hemodynamically stable.",
      ],
      style: "normal",
    },
    ...(q4Yes ? [{
      id: "q4",
      lines: ["✓ Diagnosis updated — UTI source (N39.0) + E. coli ESBL+ (B96.20) confirmed with ICD specificity"],
      style: "confirmed2",
    }] : []),
    ...(q4Clarified ? [{
      id: "q4-pending",
      lines: [`? Infection source still under assessment — ${q4Adj.text || stripAnswerPrefix(cdiAnswers.q4)}`],
      style: "pending",
    }] : []),
    ...(q5Yes ? [{
      id: "q5",
      lines: ["✓ Diagnosis updated — Metabolic Acidosis (E87.2) documented as codeable complication"],
      style: "confirmed2",
    }] : []),
    ...(q5Clarified ? [{
      id: "q5-pending",
      lines: [`? Acid-base diagnosis still under assessment — ${q5Adj.text || stripAnswerPrefix(cdiAnswers.q5)}`],
      style: "pending",
    }] : []),
    ...(q6Yes ? [{
      id: "q6",
      lines: ["✓ Vasopressor wean trajectory documented"],
      style: "confirmed2",
    }] : []),
    ...(q6Clarified ? [{
      id: "q6-pending",
      lines: [`? Hemodynamic plan still under reassessment — ${q6Adj.text || stripAnswerPrefix(cdiAnswers.q6)}`],
      style: "pending",
    }] : []),
  ];

  const noteStyleMap2 = {
    meta:       { bg: "transparent", border: "transparent",  color: "#888",   fw: 400 },
    section2:   { bg: "transparent", border: "transparent",  color: "#003366", fw: 700 },
    normal:     { bg: "transparent", border: "transparent",  color: "#222",   fw: 400 },
    added:      { bg: "#f0fdf4",     border: "#6ee7b7",      color: "#065f46", fw: 400 },
    confirmed2: { bg: "#f0fdf4",     border: "transparent",  color: "#059669", fw: 400 },
    pending:    { bg: "#fffbeb",     border: "#fcd34d",      color: "#92400e", fw: 400 },
  };

  return (
    <div>
      {/* Brief FHIR sweep indicator */}
      {!fhirDone ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 160 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>⟳</div>
            <div style={{ fontFamily: "Tahoma", fontSize: 12, fontWeight: 700, color: "#1a1a1a" }}>
              Receiving overnight results…
            </div>
            <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#6b7280", marginTop: 4 }}>Culture · VBG · Vitals</div>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: 400, border: "1px solid #e5e7eb" }}>

          {/* ── LEFT: Progress Note ─────────────────────────────────────── */}
          <div style={{ borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "8px 14px", background: "#f4f6f8", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#374151" }}>📄 Progress Note — Day 1</span>
              <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#059669", fontWeight: 700 }}>● INPATIENT</span>
            </div>
            <div style={{ padding: "14px 16px", flex: 1 }}>
              {progressNoteBlocks.map((block, bi) => {
                const s = noteStyleMap2[block.style];
                const isSection = block.style === "section2";
                const isConfirmed = block.style === "confirmed2";
                const indented = block.style === "added" || block.style === "pending";

                if (isConfirmed) return (
                  <div key={block.id} style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 0 3px 0" }}>
                    <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", fontWeight: 600 }}>{block.lines[0]}</span>
                  </div>
                );

                return (
                  <div key={block.id} style={{
                    marginBottom: isSection ? 2 : 8,
                    marginTop: isSection && bi > 0 ? 10 : 0,
                    paddingLeft: indented ? 10 : 0,
                    borderLeft: `3px solid ${s.border}`,
                    background: s.bg,
                    paddingTop: indented ? 4 : 0,
                    paddingBottom: indented ? 4 : 0,
                    paddingRight: indented ? 8 : 0,
                  }}>
                    {block.lines.map((line, i) => (
                      <div key={i} style={{
                        fontFamily: "Tahoma",
                        fontSize: isSection && i === 0 ? 9 : 10,
                        color: line === "" ? "transparent" : s.color,
                        fontWeight: isSection && i === 0 ? 700 : s.fw,
                        lineHeight: line === "" ? 0.5 : 1.7,
                        letterSpacing: isSection && i === 0 ? 0.5 : 0,
                      }}>
                        {line || " "}
                      </div>
                    ))}
                    {block.style === "added" && (
                      <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", marginTop: 2, opacity: 0.8 }}>✓ Added to note</div>
                    )}
                  </div>
                );
              })}
              {/* Pending CDI refinements — note already drafted by physician */}
              {cdiGaps.filter(c => !cdiAnswers[c.key] && c.key !== "q6").map(c => (
                <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 0", opacity: 0.5 }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#d97706" }}>⟳</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#9ca3af", fontStyle: "italic" }}>
                    {c.key === "q4" ? "ICD specificity pending for UTI source" : "ICD specificity pending for metabolic acidosis"}
                  </span>
                </div>
              ))}
            </div>
            {/* DRG footer — live API */}
            {(() => {
              const drg = mrRealDRG || (() => {
                const d = deriveDRG(allAnswers, cdiAdjudications);
                return { drg: d.drg, label: d.label, wt: d.wt, color: d.color, bg: d.bg, border: d.border };
              })();
              return (
                <div style={{ padding: "7px 14px", background: drg.bg, borderTop: `2px solid ${drg.border}`, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontFamily: "Courier New", fontSize: 14, fontWeight: 700, color: drg.color }}>DRG {drg.drg}</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: drg.color }}>{drg.label} · wt {drg.wt}</span>
                  {mrDrgLoading && <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#888" }}>⟳</span>}
                  <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: mrRealDRG ? "#059669" : "#888" }}>
                    {mrRealDRG ? "● Live · MS-DRG V43.1" : "Updates as you add to note ↑"}
                  </span>
                </div>
              );
            })()}
          </div>

          {/* ── RIGHT: Docstribe overnight AI ──────────────────────────── */}
          <div style={{ background: "#fafaf9", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "8px 14px", background: "linear-gradient(135deg,#6d28d9,#4c1d95)", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13 }}>🤖</span>
              <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff" }}>Docstribe</span>
              <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,0.6)", marginLeft: 4 }}>
                Morning Rounds · {overnightAnswered}/{cdiGaps.length} added
              </span>
              <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: "#a5f3fc" }} />
            </div>

            <div style={{ padding: "10px 14px", flex: 1, overflowY: "auto" }}>

              {/* ── DRG Header — live + if-suspected-confirmed ── */}
              {(() => {
                const cur = mrRealDRG || (() => { const d = deriveDRG(allAnswers, cdiAdjudications); return { drg: d.drg, label: d.label, wt: d.wt, color: d.color, bg: d.bg, border: d.border }; })();
                const pot = suspectedDRG;
                const curWt = parseFloat(cur.wt) || 0;
                const potWt = parseFloat(pot?.wt) || 0;
                const delta = pot ? (potWt - curWt).toFixed(4) : null;
                const same  = pot && cur.drg === pot.drg;
                return (
                  <div style={{ marginBottom: 12, border: "1px solid #e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ padding: "5px 10px", background: "linear-gradient(135deg,#1e293b,#334155)", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: "#fff" }}>DRG</span>
                      <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "rgba(255,255,255,0.55)" }}>
                        {mrDrgLoading ? "Calculating…" : "Day 1 · Live · MS-DRG V43.1"}
                      </span>
                      {mrRealDRG && <span style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#4ade80" }}>● API</span>}
                    </div>
                    <div style={{ padding: "7px 10px", background: "#f8fafc", display: "flex", alignItems: "center", gap: 0 }}>
                      <div style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 2 }}>Current</div>
                        {mrDrgLoading ? <div style={{ color: "#94a3b8", fontSize: 16 }}>…</div> : <>
                          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 20, fontWeight: 700, color: same ? "#059669" : "#374151" }}>{cur.drg}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#374151", lineHeight: 1.4 }}>{cur.label}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#94a3b8" }}>wt {cur.wt}</div>
                        </>}
                      </div>
                      {pot && !same && !mrDrgLoading && (
                        <>
                          <div style={{ padding: "0 8px", textAlign: "center" }}>
                            <div style={{ fontSize: 14, color: "#f59e0b" }}>→</div>
                            {delta && parseFloat(delta) > 0 && <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#059669", fontWeight: 700 }}>+{delta}</div>}
                          </div>
                          <div style={{ flex: 1, textAlign: "center", background: "#fffbeb", border: "1px dashed #fcd34d", borderRadius: 3, padding: "4px 0" }}>
                            <div style={{ fontFamily: "Tahoma", fontSize: 7, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 2 }}>If suspicions confirmed</div>
                            <div style={{ fontFamily: "'Courier New', monospace", fontSize: 20, fontWeight: 700, color: "#92400e" }}>{pot.drg}</div>
                            <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#78350f", lineHeight: 1.4 }}>{pot.label}</div>
                            <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#fcd34d" }}>wt {pot.wt}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#555", marginBottom: 10, lineHeight: 1.6 }}>
                Overnight results are in. Based on what was ordered and resulted, here's what can be added to today's progress note.
              </div>

              <MorningCDISuggestionsPanel
                cards={cdiGaps}
                cdiAnswers={cdiAnswers}
                adjudications={cdiAdjudications}
                processingKeys={mrProcessingKeys}
                onApply={applyMrAddendum}
              />

              {overnightAnswered === cdiGaps.length && cdiGaps.length > 0 && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: 3 }}>
                  <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 3 }}>✓ Progress note complete</div>
                  <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#047857", lineHeight: 1.6 }}>
                    {mrRealDRG ? `DRG ${mrRealDRG.drg} · ${mrRealDRG.label} · wt ${mrRealDRG.wt}` : `DRG ${deriveDRG(allAnswers, cdiAdjudications).drg} · ${deriveDRG(allAnswers, cdiAdjudications).label}`}
                    <br />Proceed to ⑤ Outcome →
                  </div>
                </div>
              )}

              {/* ── ICD-10 Table with Suspected Codes ── */}
              <div style={{ marginTop: 12, border: "1px solid #e2e8f0", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ padding: "5px 10px", background: "linear-gradient(180deg,#f0f9ff,#e0f2fe)", borderBottom: "1px solid #bae6fd", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#0369a1", textTransform: "uppercase", letterSpacing: 0.3 }}>ICD-10 Summary</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#0284c7" }}>· Day 1</span>
                  {suspectLoading && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b", animation: "pulse 0.8s infinite", display: "inline-block", marginLeft: 4 }} />}
                  <span style={{ marginLeft: "auto", fontFamily: "Courier New", fontSize: 8, color: mrRealDRG ? "#059669" : "#888" }}>
                    {mrRealDRG ? "● Live · MS-DRG V43.1" : "MS-DRG V43.1"}
                  </span>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f0f9ff" }}>
                      {["ICD-10", "Diagnosis", "CC/MCC", "Status"].map(h => (
                        <th key={h} style={{ padding: "3px 6px", textAlign: "left", borderBottom: "1px solid #bae6fd", color: "#0369a1", fontSize: 7.5, fontWeight: 700, fontFamily: "Tahoma", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Confirmed codes from all CDI answers */}
                    {confirmedDay1Codes.map((c) => (
                      <tr key={c.code} style={{ background: "#f0fdf4" }}>
                        <td style={{ padding: "3px 6px", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#003366", borderBottom: "1px solid #f0f9ff", whiteSpace: "nowrap" }}>{c.code}</td>
                        <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8.5, color: "#333", borderBottom: "1px solid #f0f9ff" }}>{c.desc}</td>
                        <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #f0f9ff", whiteSpace: "nowrap" }}>
                          {c.type && c.type !== '—' ? <span style={{ background: c.type === 'MCC' ? "#fee2e2" : "#fff7ed", border: `1px solid ${c.type === 'MCC' ? '#fca5a5' : '#fed7aa'}`, color: c.type === 'MCC' ? '#cc0000' : '#92400e', fontSize: 7.5, fontWeight: 700, padding: "0 4px", fontFamily: "Tahoma" }}>{c.type}</span> : <span style={{ color: "#94a3b8", fontSize: 8 }}>—</span>}
                        </td>
                        <td style={{ padding: "3px 6px", borderBottom: "1px solid #f0f9ff" }}>
                          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#059669", fontWeight: 700 }}>✓ Confirmed</span>
                        </td>
                      </tr>
                    ))}
                    {/* Suspected codes — from CDI clarifications + AI analysis of physician note */}
                    {allDay1SuspectedCodes.length > 0 && (
                      <tr>
                        <td colSpan={4} style={{ padding: "4px 6px 2px 6px", background: "#fffbeb", borderTop: "2px solid #fcd34d" }}>
                          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: "#92400e", textTransform: "uppercase", letterSpacing: 0.4 }}>Suspected — based on physician documentation</span>
                        </td>
                      </tr>
                    )}
                    {allDay1SuspectedCodes.map((c, i) => (
                      <tr key={c.code + i} style={{ background: "#fffbeb" }}>
                        <td style={{ padding: "3px 6px", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#92400e", borderBottom: "1px solid #fef9c3", whiteSpace: "nowrap" }}>{c.code}</td>
                        <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8.5, color: "#333", borderBottom: "1px solid #fef9c3" }}>
                          <div>{c.desc}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#78350f", marginTop: 1, fontStyle: "italic" }}>{c.evidence}</div>
                        </td>
                        <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #fef9c3", whiteSpace: "nowrap" }}>
                          {c.ccMcc && c.ccMcc !== '—' ? <span style={{ background: "#fff7ed", border: "1px solid #fed7aa", color: "#92400e", fontSize: 7.5, fontWeight: 700, padding: "0 4px", fontFamily: "Tahoma" }}>{c.ccMcc}</span> : <span style={{ color: "#94a3b8", fontSize: 8 }}>—</span>}
                        </td>
                        <td style={{ padding: "3px 6px", borderBottom: "1px solid #fef9c3" }}>
                          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, background: "#fef9c3", color: "#92400e", border: "1px solid #fcd34d", padding: "1px 5px", borderRadius: 8, fontWeight: 600, whiteSpace: "nowrap" }}>
                            {c.suspicion === 'possible' ? '? Possible' : '⚑ Monitor'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* Confirm orders for suspected codes */}
                {allDay1SuspectedCodes.length > 0 && (
                  <div style={{ padding: "5px 10px 7px 10px", background: "#fffbeb", borderTop: "1px solid #fde68a" }}>
                    <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#92400e", fontWeight: 700, marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.3 }}>Orders to confirm or rule out:</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {allDay1SuspectedCodes.map((c, i) => c.confirmOrder && (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, background: "#fff", border: "1px solid #fcd34d", borderRadius: 3, padding: "3px 9px" }}>
                          <span style={{ fontFamily: "Tahoma", fontSize: 8, color: "#92400e", fontWeight: 600 }}>{c.desc.split(' ').slice(0,2).join(' ')}</span>
                          <span style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#555" }}>→ {c.confirmOrder}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Hidden data — kept for downstream steps */}
      {false && <div>
      {/* ═══ ORDERS INTELLIGENCE — Full Lifecycle: Order → FHIR Result → AI Gap ═══ */}
      <DocstribeOverlay title="Orders Intelligence — FHIR Results Received · AI Surfaces Documentation Gaps" priority="HIGH">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <AIPulse label="LIVE FEED ACTIVE" color="purple" />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#555" }}>
            04/16/2026 · 06:00 sweep · {ordersData.length} orders analyzed · {ordersData.filter(o => o.gapLevel === "red").length} critical gaps · {ordersData.filter(o => o.gapLevel === "amber").length} documentation gaps
          </span>
          <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontWeight: 700 }}>
            Cerner FHIR R4 · Real-time
          </span>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 10, marginBottom: 7, flexWrap: "wrap" }}>
          {[
            { color: "#fef2f2", border: "#fca5a5", text: "#cc0000", label: "🚨 Critical gap — code missing" },
            { color: "#fff7ed", border: "#fed7aa", text: "#d97706", label: "⚠ Documentation gap" },
            { color: "#f0f6ff", border: "#93c5fd", text: "#1d4ed8", label: "ℹ Document in A&P" },
            { color: "#f0fdf4", border: "#6ee7b7", text: "#059669", label: "✓ No gap" },
          ].map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 12, height: 12, background: l.color, border: `1px solid ${l.border}` }} />
              <span style={{ fontFamily: "Tahoma", fontSize: 8, color: l.text, fontWeight: 600 }}>{l.label}</span>
            </div>
          ))}
        </div>

        {/* Orders table */}
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 9, border: "1px solid #aab8c8" }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#1a3f6b,#003366)" }}>
              {["Type", "Order / Observation", "FHIR Resource", "Ordered", "Resulted", "Result Value", "AI Analysis", "Documentation Gap"].map(h => (
                <th key={h} style={{ padding: "3px 5px", textAlign: "left", color: "#e0eeff", fontSize: 8, fontWeight: 700, borderRight: "1px solid #2a5a9b", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(() => {
              const cats = ["Lab", "Culture", "Imaging", "Medication", "Procedure"];
              const catColors = { Lab: "#3b82f6", Culture: "#8b5cf6", Imaging: "#0891b2", Medication: "#d97706", Procedure: "#059669" };
              let lastCat = null;
              return ordersData.map((row, i) => {
                const isNewCat = row.cat !== lastCat;
                lastCat = row.cat;
                const gapBg = row.gapLevel === "red" ? "#fef2f2" : row.gapLevel === "amber" ? "#fff7ed" : row.gapLevel === "info" ? "#f0f6ff" : "#f9fafb";
                const gapBorder = row.gapLevel === "red" ? "#fca5a5" : row.gapLevel === "amber" ? "#fed7aa" : row.gapLevel === "info" ? "#93c5fd" : "#e5e7eb";
                const gapColor = row.gapLevel === "red" ? "#cc0000" : row.gapLevel === "amber" ? "#d97706" : row.gapLevel === "info" ? "#1d4ed8" : "#059669";
                const resolved = row.cdi && cdiAnswers[row.cdi === "CDI Q4" ? "q4" : "q5"];
                return (
                  <tr key={i} style={{ background: resolved ? "#f0fdf4" : gapBg, borderBottom: `1px solid ${gapBorder}` }}>
                    <td style={{ padding: "3px 5px", whiteSpace: "nowrap" }}>
                      {isNewCat && (
                        <span style={{ background: catColors[row.cat], color: "#fff", fontSize: 7.5, fontWeight: 700, padding: "1px 5px", borderRadius: 2 }}>{row.cat}</span>
                      )}
                    </td>
                    <td style={{ padding: "3px 5px", fontWeight: 600, color: "#1a1a1a", fontSize: 9, maxWidth: 140 }}>{row.order}</td>
                    <td style={{ padding: "3px 5px", whiteSpace: "nowrap" }}>
                      <span style={{ background: "#e0e8f0", color: "#003366", fontSize: 7.5, fontWeight: 700, padding: "1px 4px" }}>{row.fhir}</span>
                    </td>
                    <td style={{ padding: "3px 5px", fontFamily: "Courier New", fontSize: 8, color: "#666", whiteSpace: "nowrap" }}>{row.ordered}</td>
                    <td style={{ padding: "3px 5px", fontFamily: "Courier New", fontSize: 8, color: "#666", whiteSpace: "nowrap" }}>{row.resulted}</td>
                    <td style={{ padding: "3px 5px", maxWidth: 120 }}>
                      <div style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: row.flag === "ABN" || row.flag.includes("H") ? "#cc0000" : row.flag === "FINAL" ? "#059669" : "#333" }}>{row.value}</div>
                      {row.trend && <div style={{ fontSize: 7.5, color: "#888", marginTop: 1 }}>{row.trend}</div>}
                    </td>
                    <td style={{ padding: "3px 5px", fontSize: 8.5, color: "#333", maxWidth: 160, lineHeight: 1.4 }}>
                      <span style={{ color: "#7c3aed", fontWeight: 600 }}>⚡</span> {row.ai}
                    </td>
                    <td style={{ padding: "3px 5px", maxWidth: 180 }}>
                      {resolved ? (
                        <div style={{ fontSize: 8.5, color: "#059669", fontWeight: 700 }}>
                          ✓ Addressed — {row.cdi} answered
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontSize: 8.5, color: gapColor, fontWeight: row.gapLevel === "red" ? 700 : 600, lineHeight: 1.4 }}>{row.gap}</div>
                          {row.cdi && (
                            <div style={{ marginTop: 3 }}>
                              <span style={{ fontSize: 7.5, background: "#f3f0ff", border: "1px solid #c4b5fd", color: "#7c3aed", padding: "1px 5px", fontWeight: 700 }}>→ Answer {row.cdi} below</span>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              });
            })()}
          </tbody>
        </table>

        {/* Summary strip */}
        <div style={{ marginTop: 7, display: "flex", gap: 12, alignItems: "center", padding: "5px 8px", background: "#f0f4fb", border: "1px solid #aab8c8" }}>
          {[
            { label: "Critical gaps", v: ordersData.filter(o => o.gapLevel === "red").length, c: "#cc0000" },
            { label: "CDI-linked gaps", v: ordersData.filter(o => o.cdi).length, c: "#7c3aed" },
            { label: "Resolved via CDI", v: ordersData.filter(o => o.cdi && cdiAnswers[o.cdi === "CDI Q4" ? "q4" : "q5"]).length, c: "#059669" },
            { label: "Gaps pending", v: ordersData.filter(o => o.gapLevel !== "none" && !(o.cdi && cdiAnswers[o.cdi === "CDI Q4" ? "q4" : "q5"])).length, c: "#d97706" },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ fontFamily: "Courier New", fontSize: 16, fontWeight: 700, color: s.c }}>{s.v}</span>
              <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555" }}>{s.label}</span>
            </div>
          ))}
          <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontStyle: "italic" }}>Answer CDI queries below to resolve gaps ↓</span>
        </div>
      </DocstribeOverlay>

      {/* Two-column: Action Needed (left) + CDI Queries (right) */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        {/* Action Needed Today */}
        <CernerSection title="⏳ Action Needed Today — 04/16/2026 Morning Rounds">
          <div style={{ marginBottom: 5, display: "flex", gap: 8, alignItems: "center" }}>
            <AIPulse label="ROUNDING MODE" color="green" />
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Dr. Patel · 4W-412 Bed A</span>
          </div>
          {pendingOrders.map((item, i) => {
            const resolved = item.resolvedBy && cdiAnswers[item.resolvedBy];
            return (
              <div key={i} style={{ padding: "4px 6px 4px 10px", borderBottom: "1px solid #f0f0f0", fontFamily: "Tahoma", background: resolved ? "#ecfdf5" : item.urgent ? "#fff7ed" : "#fff" }}>
                <div style={{ display: "flex", gap: 4, alignItems: "flex-start", fontSize: 9.5, color: resolved ? "#065f46" : item.urgent ? "#7a2e0e" : "#333", fontWeight: item.urgent && !resolved ? 600 : 400, textDecoration: resolved ? "line-through" : "none", opacity: resolved ? 0.75 : 1 }}>
                  <span style={{ color: resolved ? "#059669" : item.urgent ? "#ea580c" : "#d97706", flexShrink: 0 }}>{resolved ? "✓" : item.urgent ? "⚠" : "○"}</span>
                  {item.text}
                </div>
                <div style={{ marginTop: 2, marginLeft: 12, fontSize: 7.5, color: "#7c3aed", fontStyle: "italic" }}>↳ {item.source}</div>
                {item.resolvedBy && (
                  <div style={{ marginTop: 3, marginLeft: 12 }}>
                    {resolved
                      ? <span style={{ fontSize: 8, background: "#dcfce7", border: "1px solid #86efac", color: "#065f46", padding: "1px 6px", fontWeight: 700 }}>✓ Addressed — {item.resolvedLabel} documented</span>
                      : <span style={{ fontSize: 8, background: "#f3f0ff", border: "1px solid #c4b5fd", color: "#7c3aed", padding: "1px 6px" }}>→ Answer {item.resolvedLabel} to address this</span>
                    }
                  </div>
                )}
              </div>
            );
          })}
        </CernerSection>

        {/* CDI Gaps with answer cards */}
        <DocstribeOverlay title="Overnight results — 2 documentation suggestions">
          <div style={{ background: "#f0fdf4", border: "1px solid #86efac", padding: "4px 7px", fontSize: 9.5, color: "#065f46", marginBottom: 7 }}>
            <strong>Based on:</strong> Urine culture finalized (E. coli ESBL+) · VBG overnight (pH 7.28)
          </div>
          {cdiGaps.map((q, idx) => (
            <CDIQueryAnswerCard
              key={q.key}
              num={idx + 4}
              code={q.code}
              desc={q.desc}
              type={q.type}
              question={q.question}
              options={q.options}
              dictText={q.dictText}
              onAnswer={(ans) => recordCdiAnswer(q.key, ans)}
              answered={cdiAnswers[q.key]}
            />
          ))}
        </DocstribeOverlay>
      </div>

      {/* ── Documentation Complete — Written Back to EHR ── */}
      {(() => {
        const ga = globalAnswers || {};
        const allAnswers = { ...ga, ...cdiAnswers };
        const txt = (v) => { if (!v) return ""; if (typeof v === "string") return v; return (v.text || v.desc || ""); };

        const queryLog = [
          { num: "Q1", code: "R65.21", desc: "Septic Shock",             type: "MCC", answer: txt(ga.q1),       location: "H&P A&P · Admission note" },
          { num: "Q2", code: "N17.9",  desc: "Acute Kidney Injury",      type: "CC",  answer: txt(ga.q2),       location: "H&P A&P · Admission note" },
          { num: "Q3", code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC", answer: txt(ga.q3),       location: "H&P A&P · Admission note" },
          { num: "Q4", code: "N39.0 + B96.20", desc: "UTI Source + Organism", type: "—",  answer: txt(cdiAnswers.q4), location: "Progress Note · Day 1 04/16" },
          { num: "Q5", code: "E87.2",  desc: "Metabolic Acidosis",       type: "CC",  answer: txt(cdiAnswers.q5),   location: "Progress Note · Day 1 04/16" },
        ];

        const ordersWritten = [
          { order: "Meropenem 500mg IV q8h (CKD-adjusted)", trigger: "Q4 — E. coli ESBL+ UTI confirmed", status: cdiAnswers.q4 ? "✓ Written" : "Pending Q4" },
          { order: "Vancomycin + Pip/Tazo — DISCONTINUED", trigger: "Q4 — de-escalation per ESBL sensitivity", status: cdiAnswers.q4 ? "✓ Written" : "Pending Q4" },
          { order: "Creatinine repeat — 14:00 today", trigger: "Q2 — AKI Stage II trending", status: ga.q2 ? "✓ Written" : "Pending Q2" },
          { order: "Procalcitonin repeat — 17:10 today", trigger: "Sepsis protocol — 24h serial", status: "✓ Written" },
          { order: "SEP-1 6h bundle — volume reassessment note", trigger: "SEP-1 compliance — element due", status: "✓ Written" },
          { order: "ICD-10 codes sent to coding dept", trigger: "All documented CDI answers", status: Object.keys(allAnswers).length >= 3 ? "✓ Submitted" : "Partial — pending queries" },
        ];

        const notesWritten = [
          { note: "Admission H&P — signed", author: "Patel, Anil MD", time: "04/15/2026 17:30", content: "Septic shock (R65.21), AKI Stage II (N17.9), Metabolic Encephalopathy (G93.41), CKD Stage 3, T2DM, CAD — all documented in A&P", done: true },
          { note: "Progress Note — Day 1 AM", author: "Patel, Anil MD", time: "04/16/2026 08:15", content: `UTI source E. coli ESBL+ (N39.0 + B96.20)${cdiAnswers.q5 ? " · Metabolic Acidosis (E87.2)" : ""} — added to A&P. Antibiotic de-escalation documented.`, done: Object.keys(cdiAnswers).length > 0 },
          { note: "CDI Response Documentation", author: "AI-assisted · Dr. Patel co-signed", time: "04/16/2026 08:20", content: `${Object.keys(allAnswers).length}/5 CDI queries answered and co-signed. Responses auto-populated into structured A&P fields.`, done: Object.keys(allAnswers).length > 0 },
          { note: "Concurrent UR Review — submitted", author: "Docstribe · Auto", time: "04/16/2026 08:21", content: `DRG ${deriveDRG(ga).drg} with supporting documentation bundle sent to payer for concurrent review`, done: true },
        ];

        const answeredCount = Object.keys(allAnswers).length;

        return (
          <DocstribeOverlay title={`Documentation Summary — ${answeredCount}/5 Queries Written to EHR${answeredCount === 5 ? " · Complete ✓" : " · In Progress"}`}>
            {/* Query answer log */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 5 }}>
                CDI Query Responses — Physician Documentation
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 9.5, border: "1px solid #aab8c8" }}>
                <thead>
                  <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
                    {["Query", "ICD-10", "Diagnosis", "CC/MCC", "Physician Response", "Written To", "Status"].map(h => (
                      <th key={h} style={{ padding: "2px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 8.5, fontWeight: 700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {queryLog.map((q, i) => {
                    const done = q.answer.length > 0;
                    return (
                      <tr key={i} style={{ background: done ? "#f0fdf4" : i % 2 === 0 ? "#fff" : "#faf7ff" }}>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec" }}>
                          <span style={{ background: "#7c3aed", color: "#fff", fontSize: 7.5, fontWeight: 700, padding: "0 4px", borderRadius: 2 }}>{q.num}</span>
                        </td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#003366" }}>{q.code}</td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", color: "#333" }}>{q.desc}</td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", textAlign: "center" }}>
                          {q.type !== "—" && <span style={{ background: q.type === "MCC" ? "#fef2f2" : "#fff7ed", border: `1px solid ${q.type === "MCC" ? "#fca5a5" : "#fed7aa"}`, color: q.type === "MCC" ? "#cc0000" : "#cc6600", fontSize: 7.5, fontWeight: 700, padding: "0 3px" }}>{q.type}</span>}
                          {q.type === "—" && <span style={{ color: "#888" }}>—</span>}
                        </td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: done ? "#065f46" : "#999", fontStyle: done ? "normal" : "italic", maxWidth: 200 }}>
                          {done ? `"${q.answer.slice(0, 80)}${q.answer.length > 80 ? "…" : ""}"` : "Awaiting physician response"}
                        </td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 8.5, color: "#555" }}>{q.location}</td>
                        <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", textAlign: "center" }}>
                          {done
                            ? <span style={{ color: "#059669", fontWeight: 700, fontSize: 8.5 }}>✓ In Chart</span>
                            : <span style={{ color: "#d97706", fontSize: 8.5 }}>⏳ Pending</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Orders written */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <div>
                <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 5 }}>Orders Triggered by CDI Documentation</div>
                {ordersWritten.map((o, i) => (
                  <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start", padding: "3px 0", borderBottom: "1px solid #f0f0f0" }}>
                    <span style={{ fontSize: 10, color: o.status.startsWith("✓") ? "#059669" : "#d97706", flexShrink: 0 }}>{o.status.startsWith("✓") ? "✓" : "⏳"}</span>
                    <div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#1a1a1a", fontWeight: 600 }}>{o.order}</div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#7c3aed", fontStyle: "italic" }}>↳ {o.trigger}</div>
                    </div>
                    <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8, color: o.status.startsWith("✓") ? "#059669" : "#d97706", fontWeight: 700, flexShrink: 0 }}>{o.status}</span>
                  </div>
                ))}
              </div>

              {/* Notes written */}
              <div>
                <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 5 }}>Chart Documentation — Written to EHR</div>
                {notesWritten.map((n, i) => (
                  <div key={i} style={{ padding: "4px 6px", marginBottom: 4, background: n.done ? "#f0fdf4" : "#faf7ff", border: `1px solid ${n.done ? "#6ee7b7" : "#c4b5fd"}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                      <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: n.done ? "#065f46" : "#5b21b6" }}>{n.note}</span>
                      <span style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#888" }}>{n.time}</span>
                    </div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555", marginBottom: 2 }}>— {n.author}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#333", fontStyle: "italic", lineHeight: 1.4 }}>{n.content}</div>
                    <div style={{ marginTop: 3 }}>
                      <span style={{ fontSize: 8, fontWeight: 700, color: n.done ? "#059669" : "#d97706" }}>{n.done ? "✓ Written to Chart" : "⏳ Pending"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final status strip */}
            <div style={{ background: answeredCount === 5 ? "#ecfdf5" : "#fffbeb", border: `1px solid ${answeredCount === 5 ? "#6ee7b7" : "#fcd34d"}`, padding: "6px 10px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "Courier New", fontSize: 18, fontWeight: 700, color: answeredCount === 5 ? "#059669" : "#d97706" }}>{answeredCount}/5</span>
              <div>
                <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: answeredCount === 5 ? "#065f46" : "#92400e" }}>
                  {answeredCount === 5 ? "Documentation complete — all CDI queries answered and written to chart" : `${5 - answeredCount} CDI quer${5 - answeredCount > 1 ? "ies" : "y"} still pending — complete above to finalize documentation`}
                </div>
                <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#555", marginTop: 2 }}>
                  DRG {deriveDRG(ga).drg} · {Object.keys(allAnswers).length} physician responses · Concurrent review submitted · Proceed to ⑤ Outcome →
                </div>
              </div>
              {answeredCount === 5 && <AIPulse label="ALL DOCUMENTATION COMPLETE" color="green" />}
            </div>
          </DocstribeOverlay>
        );
      })()}
      </div>}
    </div>
  );
}

// ─── STEP 5: Documentation Status Dashboard ──────────────────────────────────
function DRGDashboardContent({ globalAnswers }) {
  const ga = globalAnswers || {};
  const withDocstribe = deriveDRG(ga);
  const withoutDocstribe = deriveDRG({});

  // Dollar estimates based on DRG weights × blended Medicare rate (~$13,000/wt)
  const ratePerWt = 13000;
  const withAmt = Math.round(parseFloat(withDocstribe.wt) * ratePerWt);
  const withoutAmt = Math.round(parseFloat(withoutDocstribe.wt) * ratePerWt);
  const impact = withAmt - withoutAmt;

  return (
    <div>
      {/* Two-card DRG comparison */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>

        {/* Without complete documentation */}
        <div style={{ border: "2px solid #fca5a5", background: "#fef2f2", padding: "14px 16px" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#991b1b", textTransform: "uppercase", marginBottom: 8, letterSpacing: 0.5 }}>
            Note as originally written
          </div>
          <div style={{ fontFamily: "Courier New", fontSize: 28, fontWeight: 700, color: "#cc0000", lineHeight: 1 }}>DRG {withoutDocstribe.drg}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#b91c1c", marginTop: 3 }}>{withoutDocstribe.label} · wt {withoutDocstribe.wt}</div>
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px solid #fca5a5" }}>
            <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#991b1b", fontWeight: 700, marginBottom: 5 }}>What the note captures:</div>
            {["Fever — source unclear", "Hypotension — IVF trial", "Altered mental status", "Elevated creatinine (not staged)"].map((d, i) => (
              <div key={i} style={{ fontFamily: "Tahoma", fontSize: 9, color: "#b91c1c", marginBottom: 3, display: "flex", gap: 5 }}>
                <span style={{ flexShrink: 0 }}>—</span> {d}
              </div>
            ))}
          </div>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#9ca3af", marginTop: 10 }}>No CC/MCC — severity undercaptured</div>
        </div>

        {/* With Docstribe note additions */}
        <div style={{ border: `2px solid ${withDocstribe.border}`, background: withDocstribe.bg, padding: "14px 16px" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: withDocstribe.color, textTransform: "uppercase", marginBottom: 8, letterSpacing: 0.5 }}>
            Note with Docstribe additions
          </div>
          <div style={{ fontFamily: "Courier New", fontSize: 28, fontWeight: 700, color: withDocstribe.color, lineHeight: 1 }}>DRG {withDocstribe.drg}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: withDocstribe.color, marginTop: 3 }}>{withDocstribe.label} · wt {withDocstribe.wt}</div>
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${withDocstribe.border}` }}>
            <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: withDocstribe.color, fontWeight: 700, marginBottom: 5 }}>What the completed note captures:</div>
            {(() => {
              const items = withDocstribe.drg === "870"
                ? ["Septic Shock (R65.21) — vasopressor-dependent", "AKI Stage II (N17.9) — KDIGO staged", "Metabolic Encephalopathy (G93.41)"]
                : withDocstribe.drg === "871"
                ? ["Sepsis with organ dysfunction", "AKI Stage II (N17.9) — staged", "Source and severity documented"]
                : ["Note incomplete — no CC/MCC added", "Return to ③ to complete documentation"];
              return items.map((d, i) => (
                <div key={i} style={{ fontFamily: "Tahoma", fontSize: 9, color: withDocstribe.color, marginBottom: 3, display: "flex", gap: 5 }}>
                  <span style={{ flexShrink: 0 }}>{withDocstribe.drg !== "872" ? "✓" : "—"}</span> {d}
                </div>
              ));
            })()}
          </div>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#6b7280", marginTop: 10 }}>Reflects actual clinical severity</div>
        </div>
      </div>

      {/* Documentation status line */}
      <div style={{ background: impact > 0 ? "#ecfdf5" : "#f9fafb", border: `1px solid ${impact > 0 ? "#6ee7b7" : "#e5e7eb"}`, padding: "10px 16px", display: "flex", alignItems: "center", gap: 12, marginTop: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#374151" }}>DRG severity tier:</span>
          <span style={{ fontFamily: "Courier New", fontSize: 13, fontWeight: 700, color: "#cc0000" }}>
            {withoutDocstribe.drg} · wt {withoutDocstribe.wt}
          </span>
          <span style={{ color: "#9ca3af", fontSize: 14 }}>→</span>
          <span style={{ fontFamily: "Courier New", fontSize: 13, fontWeight: 700, color: withDocstribe.color }}>
            {withDocstribe.drg} · wt {withDocstribe.wt}
          </span>
        </div>
        {impact === 0 ? (
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#9ca3af", marginLeft: "auto" }}>
            Complete note additions in ③ and ④ to capture full severity
          </span>
        ) : (
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#047857", marginLeft: "auto" }}>
            ✓ Severity accurately documented · Claim ready
          </span>
        )}
      </div>

      {/* ICD-10-PCS — Procedure Documentation */}
      <div style={{ border: "1px solid #e5e7eb", background: "#f8fafc", padding: "12px 14px", marginTop: 10 }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#374151", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: "#6d28d9" }}>📋</span> ICD-10-PCS — Procedure Documentation
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
          {[
            { code: "02HV33Z", label: "CVC Insertion",           desc: "Right IJ · Norepinephrine access", documented: true, bundle: "CLABSI bundle" },
            { code: "0T9B7ZZ", label: "Urinary Catheterization", desc: "Foley 18Fr · AKI monitoring",       documented: true, bundle: "CAUTI bundle" },
          ].map(p => (
            <div key={p.code} style={{ padding: "9px 10px", border: `1px solid ${p.documented ? "#c4b5fd" : "#fca5a5"}`, background: p.documented ? "#f5f3ff" : "#fef2f2" }}>
              <div style={{ fontFamily: "Courier New", fontSize: 9.5, fontWeight: 700, color: p.documented ? "#6d28d9" : "#cc0000" }}>{p.code}</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, color: p.documented ? "#5b21b6" : "#991b1b", fontWeight: 600, marginTop: 2 }}>{p.label}</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#6b7280", marginTop: 1 }}>{p.desc}</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 8, fontWeight: 700, color: p.documented ? "#6d28d9" : "#d97706", marginTop: 5 }}>
                {p.documented ? `✓ Documented · ${p.bundle} satisfied` : `⚠ Not in note · ${p.bundle} gap`}
              </div>
            </div>
          ))}
        </div>
        <div style={{ background: "#eff6ff", border: "1px solid #93c5fd", borderLeft: "4px solid #2563eb", padding: "9px 12px" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#1e3a8a", fontWeight: 700, marginBottom: 4 }}>
            When ICD-10-PCS shifts the DRG — CMS MS-DRG V43.1
          </div>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#1e40af", lineHeight: 1.7 }}>
            CVC and Foley are medical support procedures — they don't change <em>this</em> sepsis DRG cluster (871–873).<br />
            The procedure that does: <strong>Mechanical Ventilation ≥96 consecutive hours</strong> (5A1955Z)<br />
            → Triggers CMS DRG 870 (Septicemia w/ MV, wt <strong>6.1290</strong>) vs. current wt {withDocstribe.wt} —
            a significant weight uplift if MV is clinically warranted and documented.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── STEP 6: Discharge + Claim + UM ─────────────────────────────────────────
function DischargeContent({ globalAnswers }) {
  const [umNeeded, setUmNeeded] = useState(null);
  const [umSent, setUmSent] = useState(false);
  const [claimFiled, setClaimFiled] = useState(false);

  // Derive DRG from what the physician actually documented in steps 3 and 4
  const ga = globalAnswers || {};
  const withDocstribe = deriveDRG(ga);
  // "Without Docstribe" assumes only the baseline sepsis admission note — no CDI queries answered
  const withoutDocstribe = deriveDRG({});

  return (
    <div>
      {/* DRG Distinction — based on what physician ACTUALLY documented */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div style={{ border: `2px solid ${withDocstribe.border}`, padding: 10, background: withDocstribe.bg }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: withDocstribe.color, fontWeight: 700, textTransform: "uppercase", marginBottom: 3 }}>
            WITH DOCSTRIBE CDI — {Object.keys(ga).length} quer{Object.keys(ga).length !== 1 ? "ies" : "y"} answered
          </div>
          <div style={{ fontFamily: "Courier New", fontSize: 22, fontWeight: 700, color: withDocstribe.color, lineHeight: 1 }}>
            DRG {withDocstribe.drg} — wt {withDocstribe.wt}
          </div>
          <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: withDocstribe.color, marginTop: 4, lineHeight: 1.6 }}>
            {withDocstribe.label}<br />
            {withDocstribe.drivers.length > 0
              ? `Drivers: ${withDocstribe.drivers.join(", ")}`
              : "No CC/MCC documented"}
            <br />
            {withDocstribe.drg === "870" ? "✅ Complete audit trail · Denial-defensible" : withDocstribe.drg === "871" ? "⚠ CC captured, MCC missing — partial documentation" : "❌ Queries unanswered — high denial risk"}
          </div>
        </div>
        <div style={{ border: "2px solid #cc0000", padding: 10, background: "#fef2f2" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#991b1b", fontWeight: 700, textTransform: "uppercase", marginBottom: 3 }}>WITHOUT DOCSTRIBE — Baseline Documentation Only</div>
          <div style={{ fontFamily: "Courier New", fontSize: 22, fontWeight: 700, color: "#cc0000", lineHeight: 1 }}>
            DRG {withoutDocstribe.drg} — wt {withoutDocstribe.wt}
          </div>
          <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#b91c1c", marginTop: 4, lineHeight: 1.6 }}>
            {withoutDocstribe.label}<br />
            No CDI queries answered — severity not captured<br />
            Missing CC/MCC documentation · High denial risk
          </div>
        </div>
      </div>

      {/* Utilization Management */}
      <DocstribeOverlay title="Utilization Management (UM) — Pre-Claim Review">
        <div style={{ fontFamily: "Tahoma" }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, color: "#003366", marginBottom: 6, textTransform: "uppercase" }}>Step 1 — UM Trigger Assessment</div>
          <CernerTable
            headers={["UM Trigger", "This Case", "Finding"]}
            rows={[
              ["ICU-level care (vasopressors)", "Yes — Norepinephrine ×48h", "⚠ UR Required"],
              ["LOS > 3 days", "Yes — LOS 4 days (04/15–04/19)", "⚠ UR Required"],
              ["High-weight DRG (870)", "Yes — wt 1.8906", "⚠ UR Required"],
              ["SEP-1 Quality Measure", "Yes — reported to CMS", "✅ Auto-submitted"],
              ["30-day readmission risk", "HIGH — complex discharge", "✅ Case Mgmt active"],
            ]}
          />

          {umNeeded === null && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 9.5, color: "#333", marginBottom: 6 }}>
                ⚠ Docstribe has identified UR triggers. Does this case require Utilization Review submission to payer?
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <CernerBtn primary onClick={() => setUmNeeded("yes")}>Yes — Send to UM</CernerBtn>
                <CernerBtn onClick={() => setUmNeeded("no")}>No — Waive UR</CernerBtn>
              </div>
            </div>
          )}

          {umNeeded === "yes" && !umSent && (
            <div style={{ marginTop: 8, background: "#f0f4fb", border: "1px solid #003366", padding: 9 }}>
              <div style={{ fontSize: 9.5, fontWeight: 700, color: "#003366", marginBottom: 5, textTransform: "uppercase" }}>Step 2 — Submit to Utilization Management</div>
              <div style={{ fontSize: 10, color: "#333", lineHeight: 1.75, marginBottom: 8 }}>
                <strong>Patient:</strong> DEMO, PATIENT · MRN 00000001 · Enc 2026-0415-1847<br />
                <strong>DRG:</strong> 870 — Sepsis w/ MCC · wt 1.8906<br />
                <strong>LOS:</strong> 4 days (admit 04/15 → discharge 04/19)<br />
                <strong>Payer:</strong> Medicare Part A<br />
                <strong>Clinical Rationale:</strong> Septic shock with vasopressor requirement (48h Norepinephrine), AKI Stage II, metabolic encephalopathy, and community-acquired pneumonia as contributing source. InterQual Level 4 met. SEP-1 bundle 100% complete. Two-Midnight criteria satisfied.
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => setUmSent(true)} style={{ padding: "6px 14px", background: "linear-gradient(180deg,#003d8c,#002a63)", border: "2px solid #001f4a", color: "#fff", fontSize: 11, fontWeight: 700, fontFamily: "Tahoma", cursor: "pointer" }}>
                  ▶ Submit to UM — Medicare Part A
                </button>
                <CernerBtn>Edit Rationale</CernerBtn>
              </div>
            </div>
          )}

          {umSent && (
            <div style={{ marginTop: 8, background: "#ecfdf5", border: "1px solid #059669", padding: 8 }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 3 }}>✓ SUBMITTED TO UTILIZATION MANAGEMENT</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#047857", lineHeight: 1.7 }}>
                UM Reference #: UM-2026-0415-0847 · Submitted 04/19 14:30<br />
                Payer: Medicare Part A · Expected response: 24–48h<br />
                Status: <strong>Pending payer review</strong>
              </div>
            </div>
          )}

          {umNeeded === "no" && (
            <div style={{ marginTop: 8, background: "#fffbeb", border: "1px solid #d97706", padding: 7 }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#92400e" }}>
                ⚠ UR waived. Ensure attending physician attestation covers medical necessity for the full length of stay.
              </div>
            </div>
          )}
        </div>
      </DocstribeOverlay>

      {/* Claim filing */}
      <DocstribeOverlay title="Claim Filing — Pre-Submission Audit">
        <CernerTable
          headers={["Pre-Claim Check", "Result", "Status"]}
          rows={[
            ["All diagnoses documented", "10 codes — all chart-sourced", "✅ Pass"],
            ["Principal diagnosis sequenced", "R65.21 — Septic Shock", "✅ Pass"],
            ["POA indicators complete", "All Y — no HAC risk", "✅ Pass"],
            ["SEP-1 bundle compliance", "100% complete — CMS reported", "✅ Pass"],
            ["Physician attestation signed", "Signed 04/15 17:30 by Dr. Patel", "✅ Pass"],
            ["DRG grouper validation", `DRG ${withDocstribe.drg} · ${withDocstribe.label} · MS-DRG V43.1`, "✅ Pass"],
            ["Payer-specific edits", "0 edits flagged — Medicare Part A", "✅ Pass"],
            ["Denial risk score", "Low — full audit trail present", "✅ Pass"],
          ]}
        />
        <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
          {!claimFiled ? (
            <button onClick={() => setClaimFiled(true)} style={{ padding: "7px 18px", background: "linear-gradient(180deg,#003d8c,#002a63)", border: "2px solid #001f4a", color: "#fff", fontSize: 11, fontWeight: 700, fontFamily: "Tahoma", cursor: "pointer" }}>
              ▶ File Claim — Medicare Part A · DRG {withDocstribe.drg}
            </button>
          ) : (
            <div style={{ background: "#ecfdf5", border: "2px solid #059669", padding: "6px 14px", fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46" }}>
              ✓ CLAIM FILED — DRG {withDocstribe.drg} · wt {withDocstribe.wt} · Clean · Submitted 04/19 14:35
            </div>
          )}
        </div>
      </DocstribeOverlay>

      {/* health system network — simplified, no dollar amounts */}
      <div style={{ background: "#e8eef5", border: "1px solid #a8b8cc", borderTop: "2px solid #003366", padding: 8, marginTop: 8 }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 11, fontWeight: 700, color: "#003366", marginBottom: 4 }}>HEALTH SYSTEM SCALE — CDI ADVISOR IMPACT</div>
        <div style={{ fontFamily: "Tahoma", fontSize: 10, lineHeight: 1.8, color: "#333" }}>
          Sepsis cases / year (health system network): <strong>~2,400</strong><br />
          Cases landing on DRG 870 vs 871 without Docstribe: <strong>~35% correctly coded</strong><br />
          Docstribe target: <strong style={{ color: "#059669" }}>&gt;95% landing on correct DRG with full CC/MCC capture</strong><br />
          <span style={{ fontSize: 9.5, color: "#666" }}>50% denial reduction · 98% clean claim rate · 25% charge capture improvement · Pay-for-success model</span>
        </div>
      </div>
    </div>
  );
}

// ─── OBS → Admission Physician Workflow ─────────────────────────────────────
// Rendered in Cerner-native style: Tahoma, flat borders, #003366 headers

function WFStepRow({ stepNum, phase, timeLabel, clinTitle, clinItems, clinAction, aiTitle, aiItems, aiNote, aiFlag, aiDrg }) {
  const isObs = phase === "obs";
  const dotBg = { "obs-start": "#cc0000", "obs-watch": "#6b7b8d", "inp-hp": "#003399", "inp-24h": "#7a5200", "inp-predc": "#8b5e00", "inp-dc": "#005c44" }[stepNum] || "#003366";

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 4, tableLayout: "fixed" }}>
      <colgroup>
        <col style={{ width: "47%" }} />
        <col style={{ width: "6%" }} />
        <col style={{ width: "47%" }} />
      </colgroup>
      <tbody>
        <tr>
          {/* Clinical / Physician side */}
          <td style={{ verticalAlign: "top", paddingRight: 5 }}>
            <div style={{ border: "1px solid #aab8c8", background: "#fff" }}>
              <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", borderBottom: "1px solid #aab8c8", padding: "3px 8px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#003366" }}>{clinTitle}</span>
                <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 9, color: "#666", fontWeight: 400 }}>{timeLabel}</span>
              </div>
              <div style={{ padding: "6px 8px" }}>
                {clinItems.map((item, i) => (
                  <div key={i} style={{ fontFamily: "Tahoma", fontSize: 11, color: "#333", lineHeight: 1.65, paddingLeft: 12, position: "relative" }}>
                    <span style={{ position: "absolute", left: 2, color: "#7799bb" }}>›</span>{item}
                  </div>
                ))}
                {clinAction && (
                  <div style={{ marginTop: 6, borderTop: "1px solid #dde4ec", paddingTop: 5, display: "flex", alignItems: "flex-start", gap: 6 }}>
                    <span style={{ background: "#003366", color: "#fff", fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, padding: "1px 6px", whiteSpace: "nowrap", flexShrink: 0 }}>ACTION</span>
                    <span style={{ fontFamily: "Tahoma", fontSize: 11, color: "#003366", fontWeight: 600, lineHeight: 1.4 }}>{clinAction}</span>
                  </div>
                )}
              </div>
            </div>
          </td>
          {/* Center connector */}
          <td style={{ textAlign: "center", verticalAlign: "middle" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: dotBg, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 8.5, fontFamily: "Tahoma", margin: "0 auto", border: "2px solid rgba(255,255,255,0.3)", boxShadow: "0 1px 4px rgba(0,0,0,.3)" }}>
              {({ "obs-start": "OBS", "obs-watch": "WAIT", "inp-hp": "H&P", "inp-24h": "24h", "inp-predc": "PRE", "inp-dc": "DC" })[stepNum] || "•"}
            </div>
          </td>
          {/* Docstribe AI side */}
          <td style={{ verticalAlign: "top", paddingLeft: 5 }}>
            <div style={{ border: "2px solid #7c3aed" }}>
              <div style={{ background: "linear-gradient(180deg,#7c3aed,#6d28d9)", borderBottom: "1px solid #5b21b6", padding: "3px 8px", display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#fff" }}>🤖 Docstribe AI</span>
                <span style={{ color: "rgba(255,255,255,.5)", fontSize: 9 }}>|</span>
                <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,.85)", fontWeight: 400 }}>{aiTitle}</span>
                <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: 4, background: "#a5f3fc", animation: "pulse 1.5s infinite" }} />
              </div>
              <div style={{ padding: "6px 8px", background: "#faf7ff" }}>
                {aiItems.map((item, i) => (
                  <div key={i} style={{ fontFamily: "Tahoma", fontSize: 11, color: "#1a1a1a", lineHeight: 1.65, paddingLeft: 12, position: "relative" }}>
                    <span style={{ position: "absolute", left: 2, color: "#7c3aed" }}>›</span>
                    {item.startsWith('"') ? <em style={{ color: "#444" }}>{item}</em> : item}
                  </div>
                ))}
                {aiNote && (
                  <div style={{ marginTop: 5, padding: "4px 7px", background: "#fff", border: "1px solid #c4b5fd", fontFamily: "Tahoma", fontSize: 10, color: "#5b21b6", lineHeight: 1.5 }}>
                    {aiNote}
                  </div>
                )}
                {aiDrg && (
                  <div style={{ marginTop: 5, display: "inline-flex", alignItems: "center", gap: 5, background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "2px 8px", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#065f46" }}>
                    {aiDrg}
                  </div>
                )}
                {aiFlag && (
                  <div style={{ marginTop: 5, display: "inline-flex", alignItems: "center", gap: 5, background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "2px 8px", fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#065f46" }}>
                    ✓ {aiFlag}
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function WFZoneBar({ type }) {
  const isObs = type === "obs";
  return (
    <div style={{
      background: isObs ? "linear-gradient(180deg,#8b1a1a,#6b0f0f)" : "linear-gradient(180deg,#003d2b,#002b1e)",
      padding: "3px 10px", marginBottom: 4, marginTop: 4,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      border: `1px solid ${isObs ? "#cc4444" : "#00704a"}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff", textTransform: "uppercase", letterSpacing: 1 }}>
          {isObs ? "▸ OBSERVATION STATUS" : "▸ INPATIENT — ADMISSION ACTIVE"}
        </span>
        {!isObs && <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,.6)" }}>Two-Midnight criteria confirmed · DRG engine active</span>}
      </div>
      <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,.5)" }}>
        {isObs ? "CMS §412.3 · Two-Midnight Rule applies" : "CMS MS-DRG V43.1 Grouper · CDI active"}
      </span>
    </div>
  );
}

function WFConversionBar() {
  return (
    <div style={{ border: "1px solid #93c5fd", marginBottom: 4, marginTop: 4, borderRadius: 2 }}>
      <div style={{ background: "linear-gradient(180deg,#1e40af,#1e3a8a)", padding: "4px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff" }}>
          Docstribe — Inpatient conversion ready
        </span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,.7)" }}>Two-Midnight criteria supported by current documentation</span>
      </div>
      <div style={{ background: "#eff6ff", padding: "8px 10px", display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center" }}>
        {/* Signals */}
        <div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#1e40af", marginBottom: 5 }}>Clinical findings supporting inpatient status:</div>
          <CernerTable
            headers={["Finding", "Value", "Criterion"]}
            rows={[
              ["Sepsis + Organ Dysfunction", "qSOFA 3/3 · Lactate 4.2", "InterQual Level 4"],
              ["AKI Stage II", "Cr 2.8 (baseline 1.4)", "Documented CC"],
              ["Vasopressor Requirement", "Norepinephrine started", "Septic Shock"],
              ["Two-Midnight Expectation", ">2 midnights expected", "CMS §412.3 supported"],
            ]}
          />
        </div>
        {/* Arrow */}
        <div style={{ textAlign: "center", padding: "0 6px" }}>
          <div style={{ fontSize: 22, color: "#1e40af", fontWeight: 700, lineHeight: 1 }}>→</div>
        </div>
        {/* Action box */}
        <div style={{ border: "1px solid #93c5fd", background: "#fff", padding: "10px 12px", borderRadius: 2 }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#374151", marginBottom: 5, borderBottom: "1px solid #e5e7eb", paddingBottom: 4 }}>When you're ready:</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 12, fontWeight: 700, color: "#003366", marginBottom: 6 }}>Convert to Inpatient</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#555", lineHeight: 1.6 }}>
            Docstribe will carry forward documentation context, criteria, and CDI suggestions for the admission note.
          </div>
        </div>
      </div>
    </div>
  );
}

function WFCycleBar({ label }) {
  return (
    <div style={{ background: "linear-gradient(180deg,#f5f0dc,#ede8cc)", border: "1px solid #c8a84b", padding: "3px 10px", margin: "4px 0", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#7a5200" }}>⟳</span>
      <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#7a5200", fontWeight: 600 }}>{label}</span>
    </div>
  );
}

function WorkflowContent() {
  return (
    <div style={{ fontFamily: "Tahoma, Segoe UI, sans-serif", fontSize: 11 }}>
      {/* Screen header */}
      <div style={{ background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", borderBottom: "2px solid #7799bb", padding: "4px 8px", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 11, color: "#003366" }}>Clinical Workflow — OBS to Inpatient Admission</span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666", marginLeft: "auto" }}>Patient: DEMO, PATIENT [00000001] · Attending: Patel, Anil MD · 04/15/2026</span>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 16, padding: "3px 2px 6px", borderBottom: "1px solid #dde4ec", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 14, height: 11, background: "linear-gradient(180deg,#e8eef5,#cdd8e5)", border: "1px solid #aab8c8" }} />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#444" }}>Physician Action</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 14, height: 11, background: "linear-gradient(180deg,#7c3aed,#6d28d9)" }} />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#444" }}>Docstribe AI Response</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 14, height: 11, background: "#003366" }} />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#444" }}>Required Action</span>
        </div>
      </div>

      {/* ── OBS Zone ── */}
      <WFZoneBar type="obs" />

      <WFStepRow
        stepNum="obs-start"
        timeLabel="T + 0h"
        clinTitle="① ED Arrival — Place OBS Order"
        clinItems={["Vitals, labs, imaging ordered", "Chief complaint documented", "Status: Observation placed"]}
        clinAction="Sign the Observation placement order"
        aiTitle="Two-Midnight Clock Starts"
        aiItems={["InterQual / MCG criteria evaluated per payer", "Two-Midnight threshold clock begins", "Status justification narrative auto-drafted"]}
      />

      <WFStepRow
        stepNum="obs-watch"
        timeLabel="T + 4–8h"
        clinTitle="② OBS Monitoring — Continue Care"
        clinItems={["Labs and imaging results returning", "Clinical picture evolving", "Severity signals emerging from data"]}
        clinAction="No action required — Docstribe monitors automatically"
        aiTitle="Continuous Clinical Monitoring"
        aiItems={["Every lab, vital, and nursing note evaluated in real time", "Tracks Two-Midnight progress vs payer threshold", "Builds inpatient justification narrative in background", "Alerts physician when conversion criteria are met"]}
      />

      {/* ── Conversion Moment ── */}
      <WFConversionBar />

      {/* ── Inpatient Zone ── */}
      <WFZoneBar type="inp" />

      <WFStepRow
        stepNum="inp-hp"
        timeLabel="Day 0"
        clinTitle="③ Admission H&P — Set Principal Diagnosis"
        clinItems={["Assessment & Plan establishes principal DX", "Principal DX → MDC → constrains DRG path", "Comorbidities listed in A&P"]}
        clinAction="Sign H&P with Assessment & Plan — once, on Day 0"
        aiTitle="DRG Baseline + First CDI Query Fired"
        aiItems={["ICD-10 codes extracted → DRG 871 baseline set", '"Document AKI Stage II — DRG shifts 871 → 870 (+$8,200)"', "CDI query written in physician-tuned clinical language"]}
        aiDrg="↑ DRG 871 → 870 potential · +$8,200 if AKI Stage documented today"
      />

      <WFCycleBar label="Repeats Every 24 Hours — Per Clinical Event · Each Progress Note Triggers DRG Recalculation" />

      <WFStepRow
        stepNum="inp-24h"
        timeLabel="Each Day"
        clinTitle="④ Daily Rounds — Progress Note + One CDI Response"
        clinItems={["SOAP note signed — standard workflow unchanged", "Docstribe surfaces one clinical question per day, embedded in note", "Physician answers in one line — no separate window or workflow"]}
        clinAction="Answer the one embedded CDI question in the progress note"
        aiTitle="Correlation Engine · DRG Recomputed Per Note"
        aiItems={['"Cr 3.2 + Lasix + fluid restriction = AKI Stage II — auto-flagged"', "Orders mapped → undocumented CCs and MCCs identified", "POA indicators captured at source, every event", "Revenue delta displayed inline after each note is signed"]}
        aiNote="DRG recomputed · Severity locked · +$4,200 captured this note"
      />

      <WFCycleBar label="Cycle Ends at Discharge — Pre-discharge check fires 4 hours before anticipated discharge" />

      <WFStepRow
        stepNum="inp-predc"
        timeLabel="T – 4h"
        clinTitle="⑤ Pre-Discharge — Review Docstribe Checklist"
        clinItems={["Conditions treated but not yet formally listed", "Docstribe surfaces each as a one-click accept / dismiss item", "Pre-auth and payer edits validated before discharge summary is written"]}
        clinAction="Open checklist · accept flagged diagnoses — one click each"
        aiTitle="Full Chart Cross-Reference · Payer Edit Validation"
        aiItems={["Cross-references all notes, orders, consults, imaging results", '"5 conditions treated — not yet in discharge summary"', "Final DRG preview computed with CMS V43.1 + payer-specific edits"]}
        aiNote="5 conditions surfaced · Each accepted with one click · DRG preview shown before summary is written"
      />

      <WFStepRow
        stepNum="inp-dc"
        timeLabel="Final"
        clinTitle="⑥ Discharge Summary — Review and Sign"
        clinItems={["Docstribe pre-fills the discharge summary template", "All accepted diagnoses included, coded, and linked to chart evidence", "Denial risk score computed — shown before chart locks"]}
        clinAction="Review the pre-filled discharge summary · sign it"
        aiTitle="Final DRG Locked · Audit Trail Complete · Claim-Ready"
        aiItems={["Final DRG validated vs CMS MS-DRG V43.1 + payer-specific edits", "Denial risk score computed before claim leaves the building", "Audit trail: every code linked to a source document in the chart"]}
        aiFlag="Final DRG Locked · Clean Chart → Clean Code → Clean Claim"
      />
    </div>
  );
}

// ─── Demo Navigator (outside PowerChart window) ─────────────────────────────
function DemoNavigator({ step, setStep }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, #1a3356, #122640)",
      borderTop: "1px solid #0d1e33",
      borderBottom: "2px solid #4a90d9",
      padding: "3px 10px",
      display: "flex", alignItems: "center", gap: 3,
      flexShrink: 0,
    }}>
      <span style={{
        color: "#7fb3e0", fontSize: 9, fontFamily: "Tahoma", marginRight: 8,
        fontWeight: 700, letterSpacing: 0.8,
        background: "rgba(74,144,217,0.15)", border: "1px solid rgba(74,144,217,0.3)",
        padding: "1px 7px", borderRadius: 2,
      }}>DEMO NAVIGATOR</span>
      {STEPS.map(s => (
        <button key={s.id} onClick={() => setStep(s.id)} style={{
          padding: "2px 8px",
          background: step === s.id
            ? "linear-gradient(180deg, #4a90d9, #357abd)"
            : step > s.id ? "rgba(40,130,40,0.4)" : "rgba(255,255,255,0.07)",
          border: step === s.id ? "1px solid #6ab0ff"
            : step > s.id ? "1px solid rgba(80,170,80,0.5)" : "1px solid rgba(255,255,255,0.15)",
          borderRadius: 2, cursor: "pointer",
          color: step === s.id ? "#fff" : step > s.id ? "#7dd87d" : "#8ab8d8",
          fontSize: 10, fontFamily: "Tahoma", whiteSpace: "nowrap",
        }}>
          {step > s.id ? "✓ " : ""}{s.label}
        </button>
      ))}
      <div style={{ flex: 1 }} />
      <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} style={{
        padding: "2px 10px",
        background: step === 0 ? "rgba(255,255,255,0.04)" : "rgba(74,144,217,0.3)",
        border: "1px solid rgba(74,144,217,0.35)", borderRadius: 2,
        color: step === 0 ? "#445566" : "#c8dff5",
        fontSize: 10, fontFamily: "Tahoma", cursor: step === 0 ? "default" : "pointer",
      }}>◄ Prev</button>
      <button onClick={() => setStep(Math.min(6, step + 1))} disabled={step === 6} style={{
        padding: "2px 10px",
        background: step === 6 ? "rgba(255,255,255,0.04)" : "linear-gradient(180deg, #4a90d9, #357abd)",
        border: "1px solid rgba(74,144,217,0.5)", borderRadius: 2,
        color: step === 6 ? "#445566" : "#fff",
        fontSize: 10, fontFamily: "Tahoma", fontWeight: step === 6 ? 400 : 600,
        cursor: step === 6 ? "default" : "pointer",
      }}>Next ►</button>
    </div>
  );
}

// ─── Main Application ───────────────────────────────────────────────────────
export default function PowerChartDemo() {
  const [step, setStep] = useState(0);
  const [section, setSection] = useState("menu");
  const [activeContentTab, setActiveContentTab] = useState("chart");
  // Global CDI answers — shared across steps so DischargeContent can derive the real DRG
  const [globalAnswers, setGlobalAnswers] = useState({});
  const [cdiAdjudications, setCdiAdjudications] = useState({});
  // ipConverted lives at App level so navigating sidebar sections doesn't reset it
  const [ipConverted, setIpConverted] = useState(false);
  // Morning rounds CDI answers — lifted so navigating away doesn't reset responses
  const [mrCdiAnswers, setMrCdiAnswers] = useState({});

  useEffect(() => { setSection("menu"); }, [step]);

  const contentTabs = [
    { id: "chart", label: "Chart View" },
    { id: "orders", label: "Orders" },
    { id: "results", label: "Results" },
    { id: "notes", label: "Documentation" },
    { id: "mar", label: "MAR" },
    { id: "docstribe", label: "CDI Advisor" },
  ];

  const resolveSection = () => {
    if (activeContentTab === "orders") return "orders";
    if (activeContentTab === "results") return "labs";
    if (activeContentTab === "notes") return "doc";
    if (activeContentTab === "docstribe") return "agents";
    if (["workflow", "cdi", "drg", "twomid", "agents", "labs", "orders", "notes", "doc", "iview", "vitals"].includes(section)) return section;
    return null;
  };

  return (
    <div style={{
      fontFamily: "Tahoma, Segoe UI, sans-serif",
      background: "#3a6ea5",
      height: "100vh", display: "flex", flexDirection: "column",
      overflow: "hidden",
    }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 14px; }
        ::-webkit-scrollbar-track { background: #f0f0f0; border-left: 1px solid #ccc; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(90deg, #c0c0c0, #d8d8d8, #c0c0c0); border: 1px solid #999; border-radius: 0; }
        ::-webkit-scrollbar-button { height: 14px; background: #e0e0e0; border: 1px solid #999; }
        button:focus { outline: none; }
      `}</style>

      {/* ── PowerChart Application Window ── */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", overflow: "hidden",
        outline: "2px solid #1a3f6b",
        boxShadow: "0 4px 24px rgba(0,0,0,0.55)",
      }}>
        <TitleBar />
        <MenuBar />
        <Toolbar />
        <PatientBanner step={step} />

        {/* ── Demo Navigator strip — sits just above the Organizer/content area ── */}
        <DemoNavigator step={step} setStep={setStep} />

        {/* Main area */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <OrganizerTree activeSection={section} onSelect={s => { setSection(s); setActiveContentTab("chart"); }} step={step} />

          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <WinTabs tabs={contentTabs} active={activeContentTab} onChange={setActiveContentTab} />
            <div style={{ flex: 1, overflow: "auto", background: "#fff", padding: 8 }}>
              <ContentRouter step={step} setStep={setStep} section={resolveSection()} globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} ipConverted={ipConverted} setIpConverted={setIpConverted} mrCdiAnswers={mrCdiAnswers} setMrCdiAnswers={setMrCdiAnswers} cdiAdjudications={cdiAdjudications} setCdiAdjudications={setCdiAdjudications} />
            </div>
          </div>
        </div>

        {/* Real PowerChart-style status bar */}
        <div style={{
          background: "linear-gradient(180deg, #e8e8e8, #d0d0d0)",
          borderTop: "1px solid #999",
          padding: "0 8px", display: "flex", alignItems: "center",
          fontSize: 10, color: "#444", fontFamily: "Tahoma, sans-serif",
          flexShrink: 0, height: 20,
        }}>
          <span style={{ borderRight: "1px solid #bbb", paddingRight: 8, marginRight: 8 }}>
            DEMO, PATIENT [00000001]
          </span>
          <span style={{ borderRight: "1px solid #bbb", paddingRight: 8, marginRight: 8 }}>
            {step >= 4 ? "4W-412 Bed A — Internal Medicine" : "ED Bay 7 — Emergency Department"}
          </span>
          <span style={{ borderRight: "1px solid #bbb", paddingRight: 8, marginRight: 8 }}>
            Patel, Anil MD
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ borderLeft: "1px solid #bbb", paddingLeft: 8, marginLeft: 8 }}>04/15/2026 17:30</span>
          <span style={{ borderLeft: "1px solid #bbb", paddingLeft: 8, marginLeft: 8, color: "#059669", fontWeight: 600 }}>
            ● Ready
          </span>
        </div>
      </div>

    </div>
  );
}
