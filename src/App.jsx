import { useState, useEffect } from "react";
import SmartFhirLive from "./SmartFhirLive";

// ═══════════════════════════════════════════════════════════════════════════
// CERNER POWERCHART — Faithful Desktop Application Replica
// with Docstribe AI Smart Application Overlay
// ═══════════════════════════════════════════════════════════════════════════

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
            background: priority === "HIGH" ? "#8b1a1a" : "#7a4a00",
            color: "#fde8e8",
            border: `1px solid ${priority === "HIGH" ? "#cc2200" : "#b06000"}`,
            padding: "0 5px", fontSize: 8.5, fontWeight: 700, fontFamily: "Tahoma",
            letterSpacing: 0.3,
          }}>{priority === "HIGH" ? "ALERT" : priority}</span>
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

function ContentRouter({ step, setStep, section, globalAnswers, setGlobalAnswers }) {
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
    2: <ConvertToIPContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />,
    3: <DailyRoundsContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />,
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

      <DocstribeOverlay title="Early Sepsis Detection" priority="HIGH">
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#cc0000", marginBottom: 4 }}>⚠ SIRS Criteria Met (3/4):</div>
            <div style={{ fontSize: 10, lineHeight: 1.6, color: "#444" }}>
              ✓ Temperature &gt;100.4°F (103.2°F)<br />
              ✓ Heart Rate &gt;90 bpm (118 bpm)<br />
              ✓ Respiratory Rate &gt;20/min (26/min)<br />
              ○ WBC pending
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#cc0000", marginBottom: 4 }}>qSOFA Score: 2/3</div>
            <div style={{ fontSize: 10, lineHeight: 1.6, color: "#444" }}>
              ✓ Altered mentation (GCS &lt;15)<br />
              ✓ Systolic BP ≤100 mmHg<br />
              ○ RR ≥22 — also met (3/3)
            </div>
          </div>
          <div style={{
            background: "#fef2f2", border: "1px solid #cc0000", borderRadius: 3,
            padding: 6, minWidth: 160, textAlign: "center",
          }}>
            <div style={{ fontSize: 9, color: "#991b1b", fontWeight: 600 }}>RECOMMENDATION</div>
            <div style={{ fontSize: 12, color: "#cc0000", fontWeight: 700, margin: "4px 0" }}>
              Initiate SEP-1 Bundle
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

      <DocstribeOverlay title="Documentation Gap Detected" priority="HIGH">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span style={{ background: "#fbbf24", color: "#000", padding: "1px 6px", borderRadius: 2, fontSize: 10, fontWeight: 700 }}>⚠ GAP</span>
          <span style={{ fontWeight: 600, color: "#b45309" }}>Severity not documented — impacts DRG assignment</span>
        </div>
        <div style={{ fontSize: 11, lineHeight: 1.7, color: "#444" }}>
          Physician note documents <strong>"Sepsis"</strong> only. Lactate <strong>4.2 mmol/L</strong> with 
          hypotension requiring IVF resuscitation meets criteria for <strong style={{ color: "#cc0000" }}>Severe Sepsis (R65.20)</strong> or 
          <strong style={{ color: "#cc0000" }}> Septic Shock (R65.21)</strong>.<br /><br />
          <strong>DRG Impact:</strong> "Sepsis" alone → DRG 871 (wt 1.4080, ~$10,500). 
          With severity → DRG 870 (wt 1.8906, ~$28,900). <strong style={{ color: "#059669" }}>Difference: +$18,400</strong>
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
      <DocstribeOverlay title="CDI Query #1 — Physician Documentation Request" priority="HIGH">
        <div style={{
          background: "#fff", border: "1px solid #c4b5fd", borderRadius: 3,
          padding: 8, marginBottom: 8,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5b21b6", marginBottom: 6, textTransform: "uppercase" }}>
            Queries for Dr. A. Patel — Encounter 2026-0415-1847
          </div>

          <QueryBlock num="1"
            text={<>Patient has Lactate of <B>4.2 mmol/L</B> and hypotension (BP 82/54) requiring IV fluid resuscitation. Does the clinical picture support a diagnosis of <B>Severe Sepsis (R65.20)</B> or <B>Septic Shock (R65.21)</B>?</>}
          />
          <QueryBlock num="2"
            text={<>Creatinine elevated to <B>2.8 mg/dL</B> from baseline of 1.4 mg/dL. Does this represent <B>Acute Kidney Injury (N17.9)</B> as organ dysfunction secondary to sepsis?</>}
          />
          <QueryBlock num="3"
            text={<>Altered mental status with GCS 13. Is this consistent with <B>Sepsis-Associated Encephalopathy (G93.41)</B>?</>}
          />
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 4 }}>
          PROJECTED IMPACT IF DOCUMENTED:
        </div>
        <CernerTable
          headers={["ICD-10", "Diagnosis", "Type", "DRG Impact", "Revenue Impact"]}
          rows={[
            ["R65.21", "Septic Shock", "MCC", "871 → 870", "+$18,400"],
            ["N17.9", "Acute Kidney Injury", "CC", "Adds CC", "+$4,200"],
            ["G93.41", "Metabolic Encephalopathy", "MCC", "Adds MCC", "+$8,900"],
          ]}
        />

        <div style={{ display: "flex", gap: 6, marginTop: 8, justifyContent: "flex-end" }}>
          <CernerBtn primary>Accept & Document</CernerBtn>
          <CernerBtn>Modify</CernerBtn>
          <CernerBtn>Defer</CernerBtn>
          <CernerBtn>Why This?</CernerBtn>
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// Step 3 — Two-Midnight Rule
function Step3() { return <TwoMidnightContent />; }

function TwoMidnightContent() {
  const [attestSigned, setAttestSigned] = useState(false);

  const criteria = [
    {
      num: 1, label: "Physician Expectation",
      rule: "Did the admitting physician reasonably expect the patient to need hospital care crossing 2 midnights?",
      evidence: "Vasopressor-dependent septic shock + multi-organ dysfunction. Admitted 04/15 at 16:47. Expected LOS 4–6 days based on clinical trajectory.",
      met: true,
    },
    {
      num: 2, label: "Medical Necessity",
      rule: "Was hospital-level care medically necessary — not custodial, social, or routine monitoring?",
      evidence: "IV vasopressors (norepinephrine), IV broad-spectrum antibiotics, hemodynamic monitoring, and continuous renal function trending — all require acute inpatient resources.",
      met: true,
    },
    {
      num: 3, label: "Severity of Illness",
      rule: "How acutely ill was the patient? Unstable vitals, organ dysfunction, high-risk comorbidities, worsening labs.",
      evidence: "MAP 58 mmHg (vasopressor-dependent), Lactate 4.2 mmol/L, Creatinine 2.8 (AKI Stage II from 1.4 baseline), GCS 13, SOFA Score 8, T2DM + CKD 3 comorbidities.",
      met: true,
    },
    {
      num: 4, label: "Intensity of Service",
      rule: "Did the patient require hospital-level interventions? IV meds, frequent monitoring, oxygen escalation, dialysis, procedures.",
      evidence: "Norepinephrine gtt, Pip/Tazo IV q8h (renal-adjusted), hourly vitals + telemetry, Foley for hourly UO, serial lactates, BMP q6h, fluid resuscitation 30 mL/kg.",
      met: true,
    },
    {
      num: 5, label: "Risk of Deterioration",
      rule: "Was there a reasonable risk the patient could worsen if not managed in hospital — even if they improved faster than expected?",
      evidence: "Septic shock without vasopressors = risk of circulatory collapse. AKI untreated = risk of dialysis requirement. Encephalopathy = airway risk. All required inpatient monitoring.",
      met: true,
    },
    {
      num: 6, label: "Expected Course of Care",
      rule: "Did the documented plan logically require care spanning 2+ midnights? Cultures pending, IV therapy ongoing, procedure tomorrow.",
      evidence: "Blood/urine cultures pending (12–48h), IV antibiotics ongoing (minimum 5–7 day course), vasopressor wean monitoring, AKI recovery trending, GI consult pending.",
      met: true,
    },
  ];

  return (
    <div>
      <DocstribeOverlay title="Two-Midnight Rule — Inpatient Admission Eligibility Verification">

        {/* Rule definition */}
        <div style={{
          background: "#e8eef5", border: "1px solid #aab8d0", borderLeft: "4px solid #003366",
          padding: "8px 10px", marginBottom: 10,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>
            CMS §412.3 — What the Two-Midnight Rule Actually Says
          </div>
          <div style={{ fontSize: 10, color: "#2a3a4a", lineHeight: 1.7 }}>
            Medicare covers an inpatient admission when the admitting physician — based on complex medical factors documented in the chart — <strong>reasonably expects the patient to require hospital care spanning at least two midnights.</strong> The physician's documented expectation is the benchmark, not the actual length of stay. A patient who improves and is discharged before two midnights can still be correctly admitted as inpatient if the physician's expectation at the time of admission was medically justified.
          </div>
        </div>

        {/* 6 criteria cards */}
        <div style={{ fontSize: 9.5, fontWeight: 700, color: "#003366", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
          Verification Checklist — Rajesh Sharma · Admit 04/15/2026
        </div>
        {criteria.map(c => (
          <div key={c.num} style={{
            display: "grid", gridTemplateColumns: "22px 1fr auto",
            gap: 0, border: "1px solid #d0d8e4", marginBottom: 5,
            background: "#fafcff",
          }}>
            <div style={{
              background: c.met ? "#003366" : "#991b1b",
              color: "#fff", fontFamily: "Tahoma", fontSize: 10, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
              writingMode: "vertical-rl", textOrientation: "mixed",
            }}>{c.num}</div>
            <div style={{ padding: "6px 8px" }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#1e3a5f", marginBottom: 2 }}>
                {c.label}
              </div>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666", fontStyle: "italic", marginBottom: 3, lineHeight: 1.5 }}>
                {c.rule}
              </div>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#222", lineHeight: 1.5, background: "#f0f4f8", padding: "3px 6px", borderLeft: "3px solid #4a90d9" }}>
                <strong>Chart evidence:</strong> {c.evidence}
              </div>
            </div>
            <div style={{
              padding: "6px 8px", display: "flex", alignItems: "center",
              fontFamily: "Tahoma", fontSize: 10, fontWeight: 700,
              color: c.met ? "#059669" : "#991b1b", whiteSpace: "nowrap",
            }}>
              {c.met ? "✅ MET" : "❌ FAIL"}
            </div>
          </div>
        ))}

        {/* Summary */}
        <div style={{
          background: "#ecfdf5", border: "1px solid #059669", padding: "6px 10px",
          marginTop: 6, marginBottom: 8, display: "flex", gap: 10, alignItems: "center",
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#065f46" }}>✓ ALL 6 CRITERIA MET — INPATIENT ADMISSION APPROPRIATE</div>
          <div style={{ fontSize: 9.5, color: "#047857" }}>Observation status would be clinically inappropriate for septic shock with multi-organ dysfunction.</div>
        </div>

        {/* Attestation */}
        <div style={{ background: "#faf7ff", border: "1px solid #7c3aed", padding: 8 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#5b21b6", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Physician Attestation Language — Required in H&P or Admission Note
          </div>
          <div style={{ fontSize: 10, color: "#333", fontStyle: "italic", lineHeight: 1.7, marginBottom: 7, padding: "4px 8px", background: "#f3eeff", border: "1px solid #c4b5fd" }}>
            "I expect this patient will require inpatient hospital care spanning at least two midnights based on vasopressor-dependent septic shock with acute kidney injury (Stage II), metabolic encephalopathy, and ongoing IV antimicrobial therapy. Cultures are pending, hemodynamic monitoring is active, and renal recovery requires serial trending. Expected LOS: 4–6 days."
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <CernerBtn primary={attestSigned} onClick={() => setAttestSigned(true)}>
              {attestSigned ? "✓ Attestation Accepted — Added to H&P" : "Accept & Add to H&P"}
            </CernerBtn>
            {!attestSigned && <CernerBtn>Modify Language</CernerBtn>}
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
      <DocstribeOverlay title="CDI Query #2 — Day 1 Follow-Up (New Clinical Data)" priority="HIGH">
        <div style={{
          background: "#fffbeb", border: "1px solid #d97706", borderRadius: 3,
          padding: 6, marginBottom: 8, fontSize: 10, color: "#92400e",
        }}>
          <strong>Trigger:</strong> New lab results + vasopressor initiation detected. 3 additional documentation opportunities identified.
        </div>

        <div style={{
          background: "#fff", border: "1px solid #c4b5fd", borderRadius: 3,
          padding: 8, marginBottom: 8,
        }}>
          <QueryBlock num="4"
            text={<>Repeat Lactate <B>3.8 mmol/L</B>. Patient required <B>Norepinephrine infusion</B> to maintain MAP &gt;65. Does this now meet criteria for <B>Septic Shock (R65.21)</B> rather than Severe Sepsis?</>}
          />
          <QueryBlock num="5"
            text={<>Urine culture: <B>E. coli (ESBL-producing)</B> &gt;100,000 CFU/mL. Please document: <B>Source — Urinary Tract Infection (N39.0)</B> and organism <B>E. coli (B96.20)</B> for coding specificity.</>}
          />
          <QueryBlock num="6"
            text={<>VBG: pH 7.28, Bicarb 16 mEq/L. Does this represent <B>Metabolic Acidosis (E87.2)</B> as additional organ dysfunction in the setting of sepsis?</>}
          />
        </div>

        <CernerTable
          headers={["ICD-10", "Diagnosis", "Type", "DRG Impact", "Revenue"]}
          rows={[
            ["R65.21", "Septic Shock (upgrade from R65.20)", "MCC", "Confirms 870", "+$18,400"],
            ["N39.0 + B96.20", "UTI source + E. coli organism", "Specificity", "Documentation", "Denial shield"],
            ["E87.2", "Metabolic Acidosis", "CC", "Additional CC", "+$2,100"],
          ]}
        />

        <div style={{ display: "flex", gap: 6, marginTop: 8, justifyContent: "flex-end" }}>
          <CernerBtn primary>Accept All & Document</CernerBtn>
          <CernerBtn>Review Individually</CernerBtn>
          <CernerBtn>Defer</CernerBtn>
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
      <DocstribeOverlay title="Dynamic DRG Calculation — Real-Time Projection">
        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 6 }}>
          DRG PROGRESSION TIMELINE
        </div>
        <CernerTable
          headers={["Timestamp", "DRG", "Description", "Weight", "Est. Revenue", "Trigger"]}
          rows={[
            ["T+0h (ED)", "871", "Sepsis w/o MCC", "1.4080", "$10,500", "Initial presentation"],
            ["T+2h (CDI #1)", "870", "Sepsis w/ MCC", "1.8906", "$28,900", "Severity documented"],
            ["T+4h (Admit)", "870", "+ AKI + Encephalopathy", "1.8906", "$28,900", "CC/MCC added"],
            ["T+20h (CDI #2)", "870", "+ Septic Shock + Acidosis", "1.8906", "$32,200", "Full capture"],
          ]}
        />

        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, marginTop: 8,
        }}>
          {[
            { label: "Final DRG", value: "870", sub: "Sepsis w/ MCC", color: "#003366" },
            { label: "DRG Weight", value: "1.8906", sub: "vs 1.4080 initial", color: "#003366" },
            { label: "Revenue Captured", value: "$32,200", sub: "+$21,700 uplift", color: "#059669" },
            { label: "CDI Queries", value: "6 / 6", sub: "All accepted", color: "#5b21b6" },
          ].map(k => (
            <div key={k.label} style={{
              border: "1px solid #aab8c8", padding: 6, textAlign: "center", background: "#f8fafc",
            }}>
              <div style={{ fontSize: 9, color: "#666", textTransform: "uppercase" }}>{k.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: k.color, fontFamily: "'Courier New', monospace" }}>{k.value}</div>
              <div style={{ fontSize: 9, color: "#059669" }}>{k.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginTop: 10, marginBottom: 4 }}>
          ALL CAPTURED DIAGNOSES
        </div>
        <CernerTable
          headers={["ICD-10", "Diagnosis", "CC/MCC", "Source"]}
          rows={[
            ["R65.21", "Septic Shock", "MCC", "CDI Query"],
            ["N17.9", "Acute Kidney Injury", "CC", "CDI Query"],
            ["G93.41", "Metabolic Encephalopathy", "MCC", "CDI Query"],
            ["E87.2", "Metabolic Acidosis", "CC", "CDI Query"],
            ["N39.0", "Urinary Tract Infection (source)", "—", "CDI Query"],
            ["B96.20", "E. coli, unspecified (ESBL+)", "—", "CDI Query"],
            ["E11.65", "T2DM with hyperglycemia", "CC", "Existing"],
            ["N18.3", "CKD Stage 3", "CC", "Existing"],
            ["I25.10", "CAD, native vessel", "CC", "Existing"],
          ]}
        />
      </DocstribeOverlay>
    </div>
  );
}

// Step 7 — Final Summary
function Step7() {
  return (
    <div>
      <DocstribeOverlay title="Encounter Summary — Revenue Intelligence Report">
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8,
        }}>
          <div style={{
            background: "#ecfdf5", border: "1px solid #059669", borderRadius: 3, padding: 8,
          }}>
            <div style={{ fontSize: 9, color: "#065f46", fontWeight: 600, textTransform: "uppercase" }}>WITH DOCSTRIBE AI</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#065f46", fontFamily: "monospace" }}>$32,200</div>
            <div style={{ fontSize: 10, color: "#047857" }}>DRG 870 — Sepsis w/ MCC — Full specificity, denial-proof</div>
          </div>
          <div style={{
            background: "#fef2f2", border: "1px solid #dc2626", borderRadius: 3, padding: 8,
          }}>
            <div style={{ fontSize: 9, color: "#991b1b", fontWeight: 600, textTransform: "uppercase" }}>WITHOUT DOCSTRIBE</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#991b1b", fontFamily: "monospace" }}>$10,500</div>
            <div style={{ fontSize: 10, color: "#b91c1c" }}>DRG 871 — Sepsis w/o MCC — Missing severity, denial risk</div>
          </div>
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: "#003366", marginBottom: 4 }}>
          AGENT ACTIVITY LOG
        </div>
        <CernerTable
          headers={["Time", "Agent", "Action", "Impact"]}
          rows={[
            ["16:47", "Triage AI", "SIRS/qSOFA screening → Sepsis flagged", "Early detection"],
            ["17:12", "CDI Agent", "Gap: 'Sepsis' → 'Severe Sepsis' specificity", "DRG 871→870"],
            ["17:15", "CDI Agent", "Query #1: 3 queries sent to Dr. Patel", "+$31,500 potential"],
            ["17:20", "Admission AI", "Two-Midnight Rule evaluated → Inpatient", "Status confirmed"],
            ["17:25", "Order AI", "Sepsis order set optimized for CKD", "Compliance"],
            ["17:30", "Case Mgmt AI", "InterQual criteria auto-checked → MET", "Pre-auth filed"],
            ["Day 2 12:00", "CDI Agent", "Query #2: Vasopressor → Septic Shock", "+$18,400 captured"],
            ["Day 2 12:05", "DRG Engine", "Final DRG 870 locked — all codes captured", "+$21,700 net"],
          ]}
        />

        <div style={{
          background: "#faf7ff", border: "2px solid #7c3aed", borderRadius: 3,
          padding: 8, marginTop: 8,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#5b21b6", marginBottom: 4 }}>
            HEALTH SYSTEM SCALE PROJECTION
          </div>
          <div style={{ fontSize: 11, lineHeight: 1.7, color: "#333" }}>
            Net Impact per sepsis encounter: <strong>+$21,700</strong><br />
            Estimated sepsis cases/year (health system network): <strong>~2,400</strong><br />
            <strong style={{ color: "#059669", fontSize: 13 }}>Projected Annual Revenue Opportunity: $52M+</strong>
          </div>
          <div style={{ marginTop: 6, fontSize: 10, color: "#666", lineHeight: 1.6 }}>
            Guarantees: 50% denial reduction · 98% clean claim rate · 25% charge capture improvement · Pay-for-success model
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

              <div style={{ background: "#fffbeb", border: "1px solid #d97706", borderLeft: "4px solid #f59e0b", padding: "8px 10px" }}>
                <div style={{ fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#92400e", marginBottom: 7, textTransform: "uppercase", letterSpacing: 0.4 }}>
                  ⚠ Documentation Gaps Identified — Action Required in Today's Note
                </div>
                {docGaps.map((g, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "72px 1fr 1fr", gap: 6, marginBottom: 5, padding: "5px 7px", background: "#fff", border: "1px solid #fcd34d" }}>
                    <div style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#003366", display: "flex", alignItems: "flex-start", paddingTop: 2 }}>{g.code}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7a2e0e", lineHeight: 1.5 }}>{g.gap}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#065f46", lineHeight: 1.5, borderLeft: "2px solid #059669", paddingLeft: 6 }}>
                      <strong>Action:</strong> {g.action}
                    </div>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <CernerBtn primary>Accept All — Auto-Insert in Note</CernerBtn>
                  <CernerBtn>Review Individually</CernerBtn>
                  <CernerBtn>Export Summary PDF</CernerBtn>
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
            <div style={{ border: "1px solid #fca5a5", background: "#fef2f2", padding: "10px 12px" }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#991b1b", textTransform: "uppercase", marginBottom: 8, letterSpacing: 0.4 }}>
                ⚠ Gaps — not in note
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
      <div style={{ fontSize: 8.5, color: '#059669', marginTop: 2, fontWeight: 600 }}>DOCUMENTED IN CHART</div>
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
        <div style={{ padding: '6px 10px', display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <CernerBtn primary onClick={() => setMode('options')}>📋 Select Response</CernerBtn>
          <CernerBtn onClick={() => setMode('write')}>✏ Write</CernerBtn>
          <CernerBtn onClick={() => { setMode('dictate'); startDictate(); }}>🎤 Dictate</CernerBtn>
          <CernerBtn onClick={() => doAccept({ code, desc, text: 'Deferred — will address at next rounding visit.' })}>Defer</CernerBtn>
        </div>
      )}
      {/* Options mode */}
      {mode === 'options' && (
        <div style={{ padding: '6px 10px' }}>
          <div style={{ fontSize: 9, color: '#5b21b6', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase' }}>Select clinical response:</div>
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
            <CernerBtn primary={!!selected} disabled={!selected} onClick={() => doAccept(selected)}>✓ Accept & Document</CernerBtn>
            <CernerBtn onClick={() => { setMode(null); setSelected(null); }}>Back</CernerBtn>
          </div>
        </div>
      )}
      {/* Write mode */}
      {mode === 'write' && (
        <div style={{ padding: '6px 10px' }}>
          <div style={{ fontSize: 9, color: '#5b21b6', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase' }}>Write your response:</div>
          <textarea
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Type clinical response for chart documentation..."
            style={{ width: '100%', height: 64, fontFamily: 'Tahoma', fontSize: 10, padding: '5px 6px', border: '1px solid #aab8c8', resize: 'vertical', boxSizing: 'border-box', color: '#222', background: '#fff' }}
          />
          <div style={{ display: 'flex', gap: 5, marginTop: 5 }}>
            <CernerBtn primary={customText.trim().length > 8} disabled={customText.trim().length < 8} onClick={() => doAccept(customText.trim())}>✓ Accept & Document</CernerBtn>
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
                <CernerBtn primary onClick={() => doAccept(customText)}>✓ Accept Dictation</CernerBtn>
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
function deriveDRG(answers) {
  // onAnswer receives either a plain string (from write/dictate) or an object {code, desc, text}
  // Normalize everything to a plain string for matching
  const txt = (v) => {
    if (!v) return "";
    if (typeof v === "string") return v;
    if (typeof v === "object") return (v.text || v.desc || JSON.stringify(v));
    return String(v);
  };
  const a1 = txt(answers.q1);
  const a2 = txt(answers.q2);
  const a3 = txt(answers.q3);
  const a4 = txt(answers.q4); // Day 1: UTI source (no CC/MCC weight)
  const a5 = txt(answers.q5); // Day 1: Metabolic Acidosis (CC)

  // MCC-level diagnoses (drive DRG 870)
  const septicShockMCC  = a1.includes("R65.21");          // confirmed Septic Shock
  const encephMCC       = a3.includes("G93.41");          // confirmed Encephalopathy

  // CC-level diagnoses (drive DRG 871 if no MCC)
  const akiCC           = a2.includes("N17.9") || a2.includes("AKI Stage");
  const acidosisCC      = a5.includes("E87.2") || a5.includes("Metabolic Acidosis");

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
function deriveICDCodes(answers) {
  const txt = (v) => { if (!v) return ""; if (typeof v === "string") return v; return (v.text || v.desc || ""); };
  const q1 = txt(answers.q1); const q2 = txt(answers.q2); const q3 = txt(answers.q3);

  const septicShock  = q1.includes("R65.21");
  const severeSepsis = q1.includes("R65.20");
  const akiDoc       = q2.includes("N17.9") || q2.toLowerCase().includes("aki stage");
  const akiDeclined  = q2.toLowerCase().includes("chronic") || q2.toLowerCase().includes("not an acute");
  const encephDoc    = q3.includes("G93.41");
  const encephDeclined = q3.toLowerCase().includes("not a separate") || q3.toLowerCase().includes("mild") || q3.toLowerCase().includes("no —");

  return [
    septicShock
      ? { code: "R65.21", desc: "Septic Shock",          type: "MCC", source: "CDI Q1", documented: true }
      : severeSepsis
      ? { code: "R65.20", desc: "Severe Sepsis",         type: "CC",  source: "CDI Q1", documented: true }
      : { code: "R65.21", desc: "Septic Shock",          type: "MCC", source: "CDI Q1", documented: false },

    akiDeclined
      ? { code: "N17.9",  desc: "AKI — Not documented",  type: "CC",  source: "CDI Q2", documented: false }
      : { code: "N17.9",  desc: "Acute Kidney Injury",   type: "CC",  source: "CDI Q2", documented: akiDoc },

    encephDeclined
      ? { code: "G93.41", desc: "Encephalopathy — Declined", type: "MCC", source: "CDI Q3", documented: false }
      : { code: "G93.41", desc: "Metabolic Encephalopathy",  type: "MCC", source: "CDI Q3", documented: encephDoc },

    { code: "E11.65", desc: "T2DM w/ Hyperglycemia",  type: "CC", source: "H&P", documented: true },
    { code: "N18.3",  desc: "CKD Stage 3",            type: "CC", source: "H&P", documented: true },
    { code: "I25.10", desc: "CAD",                    type: "CC", source: "H&P", documented: true },
  ];
}

// ─── STEP 3: Convert to Inpatient ────────────────────────────────────────────
function ConvertToIPContent({ globalAnswers, setGlobalAnswers }) {
  const [answers, setAnswers] = useState(globalAnswers || {});
  const [converted, setConverted] = useState(false);
  const [attestSigned, setAttestSigned] = useState(false);
  const [criteriaTab, setCriteriaTab] = useState('tm');
  const [showCriteria, setShowCriteria] = useState(true);   // open by default — payer auto-selects criteria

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
      question: "Lactate 4.2 mmol/L + norepinephrine 0.08 mcg/kg/min despite 30 mL/kg IVF. Can you confirm Septic Shock (R65.21) as the principal diagnosis?",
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
      question: "Creatinine 2.8 mg/dL vs. documented baseline 1.4 mg/dL (100% rise, KDIGO Stage II). Please confirm AKI (N17.9) and note whether it is believed to be prerenal vs. intrinsic in the context of sepsis.",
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
  const q1Yes = answers.q1 && answers.q1.includes("R65.21");
  const q2Yes = answers.q2 && answers.q2.includes("N17.9");
  const q3Yes = answers.q3 && answers.q3.includes("G93.41");
  const p1Yes = answers.p1 && answers.p1.includes("02HV33Z");
  const p2Yes = answers.p2 && answers.p2.includes("0T9B7ZZ");
  const diagAnswered = ['q1','q2','q3'].filter(k => answers[k]).length;
  const pcsAnswered  = ['p1','p2'].filter(k => answers[k]).length;

  const noteBlocks = [
    {
      id: "header",
      lines: [
        converted ? "ADMISSION NOTE — Patel, Anil MD" : "OBS NOTE — Patel, Anil MD",
        "04/15/2026 17:30 · MRN 00000001 · Enc 2026-0415-1847",
      ],
      style: "meta",
    },
    {
      id: "base",
      lines: [
        "A/P:",
        "1. Fever 103°F — source unclear. Cultures ordered.",
        "2. Hypotension MAP 54 — IVF + vasopressor initiated.",
        "3. Altered mental status — CT head ordered. GCS 13.",
        "4. Creatinine 2.8 mg/dL (baseline 1.4).",
      ],
      style: "normal",
    },
    ...(converted ? [{
      id: "status",
      lines: [
        "STATUS: INPATIENT — Two-Midnight criteria met.",
        "Expected LOS: 4–6 days. Payer: Medicare FFS.",
      ],
      style: "status",
    }] : []),
    ...(q1Yes ? [{
      id: "q1",
      lines: [
        "5. SEPTIC SHOCK (R65.21) — principal diagnosis.",
        "   Vasopressor-dependent. Norepi 0.08 mcg/kg/min.",
        "   Lactate 4.2 mmol/L. Sepsis-3 criteria met.",
      ],
      style: "added",
    }] : []),
    ...(q2Yes ? [{
      id: "q2",
      lines: [
        "6. ACUTE KIDNEY INJURY, Stage II (N17.9).",
        "   Creatinine 2.8 from baseline 1.4 (×2 rise, 48h).",
        "   Prerenal — sepsis-related. Pip/Tazo dose-adjusted.",
      ],
      style: "added",
    }] : []),
    ...(q3Yes ? [{
      id: "q3",
      lines: [
        "7. METABOLIC ENCEPHALOPATHY (G93.41).",
        "   GCS 13, oriented ×1. No structural cause on CT.",
        "   Sepsis-associated. Neuro checks q4h ordered.",
      ],
      style: "added",
    }] : []),
    ...(converted ? [{
      id: "procs",
      lines: [
        "Procedures:",
        "Right internal jugular central venous catheter placed on 04/15 at",
        "17:42 by Dr. Chen (Procedure Service) for vasopressor administration.",
        "Post-procedure CXR confirmed good position; no pneumothorax.",
        "",
        "Foley catheter (18Fr) placed on 04/15 at 16:50 for continuous",
        "hourly urine output monitoring in the setting of acute kidney",
        "injury and ongoing sepsis workup.",
      ],
      style: "added",
    }] : []),
  ];

  const noteStyleMap = {
    meta:   { bg: "transparent", border: "transparent", color: "#888", fw: 400 },
    normal: { bg: "transparent", border: "transparent", color: "#222", fw: 400 },
    status: { bg: "#eff6ff",     border: "#93c5fd",     color: "#1e40af", fw: 700 },
    added:  { bg: "#f0fdf4",     border: "#6ee7b7",     color: "#065f46", fw: 400 },
  };

  // CDI cards for the right panel
  const cdiCards = [
    {
      key: "q1",
      evidence: "Lactate 4.2 mmol/L · Norepinephrine 0.08 mcg/kg/min · MAP 54",
      gap:      "Your note says \"fever + low BP\" — chart confirms vasopressor-dependent Septic Shock",
      add:      "5. SEPTIC SHOCK (R65.21) — vasopressor-dependent.",
      noteLines: [
        "5. SEPTIC SHOCK (R65.21) — principal diagnosis.",
        "   Vasopressor-dependent. Norepi 0.08 mcg/kg/min.",
        "   Lactate 4.2 mmol/L. Sepsis-3 criteria met.",
      ],
      onYes: () => recordAnswer('q1', "R65.21 Septic Shock — confirmed"),
      onNo:  () => recordAnswer('q1', "Uncertain — will reassess"),
    },
    {
      key: "q2",
      evidence: "Creatinine 2.8 vs. baseline 1.4 — 100% rise in 48h (KDIGO Stage II)",
      gap:      "Your note says \"elevated creatinine\" — must be staged as AKI II for CC credit",
      add:      "6. AKI, Stage II (N17.9) — prerenal, sepsis-related.",
      noteLines: [
        "6. ACUTE KIDNEY INJURY, Stage II (N17.9).",
        "   Creatinine 2.8 from baseline 1.4 (×2 rise, 48h).",
        "   Prerenal — sepsis-related. Pip/Tazo dose-adjusted.",
      ],
      onYes: () => recordAnswer('q2', "N17.9 AKI Stage II — confirmed, prerenal sepsis-related"),
      onNo:  () => recordAnswer('q2', "Not an acute injury — chronic change from CKD"),
    },
    {
      key: "q3",
      evidence: "GCS 13, oriented ×1 · No sedation on MAR · CT head negative",
      gap:      "Your note says \"confusion\" — needs documented as Metabolic Encephalopathy (G93.41)",
      add:      "7. METABOLIC ENCEPHALOPATHY (G93.41) — sepsis-associated.",
      noteLines: [
        "7. METABOLIC ENCEPHALOPATHY (G93.41).",
        "   GCS 13, oriented ×1. No structural cause on CT.",
        "   Sepsis-associated. Neuro checks q4h ordered.",
      ],
      onYes: () => recordAnswer('q3', "G93.41 Metabolic Encephalopathy — sepsis-associated, confirmed"),
      onNo:  () => recordAnswer('q3', "No — mild AMS, not a separate diagnosis"),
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
        <div style={{ padding: "8px 14px", background: "#f4f6f8", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#374151" }}>📄 Patient Note</span>
          <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: converted ? "#059669" : "#d97706", fontWeight: 700 }}>
            {converted ? "● INPATIENT" : "● OBSERVATION"}
          </span>
        </div>
        {/* Note body */}
        <div style={{ padding: "14px 16px", flex: 1, overflowY: "auto" }}>
          {noteBlocks.map(block => {
            const s = noteStyleMap[block.style];
            return (
              <div key={block.id} style={{
                marginBottom: 10,
                paddingLeft: block.style === "added" || block.style === "status" ? 10 : 0,
                borderLeft: `3px solid ${s.border}`,
                background: s.bg,
                paddingTop: block.style !== "normal" && block.style !== "meta" ? 4 : 0,
                paddingBottom: block.style !== "normal" && block.style !== "meta" ? 4 : 0,
                paddingRight: block.style !== "normal" && block.style !== "meta" ? 8 : 0,
              }}>
                {block.lines.map((line, i) => (
                  <div key={i} style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: s.color, fontWeight: i === 0 && block.style === "added" ? 700 : s.fw, lineHeight: 1.65 }}>
                    {line}
                  </div>
                ))}
                {(block.style === "added" || block.style === "status") && (
                  <div style={{ fontFamily: "Tahoma", fontSize: 8, color: block.style === "status" ? "#1d4ed8" : "#059669", marginTop: 3, opacity: 0.8 }}>
                    {block.style === "status" ? "⟳ Updated by Docstribe" : "✓ Added to note by Docstribe"}
                  </div>
                )}
              </div>
            );
          })}
          {/* Pending diagnosis placeholders */}
          {converted && cdiCards.filter(c => !answers[c.key]).map(c => (
            <div key={c.key} style={{ marginBottom: 8, paddingLeft: 10, borderLeft: "3px dashed #d1d5db", opacity: 0.45 }}>
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: "#9ca3af", lineHeight: 1.65 }}>{c.add}</div>
              <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#9ca3af", marginTop: 2 }}>⋯ pending your response</div>
            </div>
          ))}
        </div>
        {/* DRG footer — live */}
        {converted && (() => {
          const drg = deriveDRG(answers);
          return (
            <div style={{ padding: "7px 14px", background: drg.bg, borderTop: `2px solid ${drg.border}`, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: "Courier New", fontSize: 14, fontWeight: 700, color: drg.color }}>DRG {drg.drg}</span>
              <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: drg.color }}>{drg.label} · wt {drg.wt}</span>
              <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>Updates as you complete note ↑</span>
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
            {!converted ? "Status Review" : `Note Completion · ${diagAnswered}/3 added`}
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
                  <div style={{ padding: "8px 10px", background: "#f0fdf4" }}>
                    {[
                      { text: "≥2 midnights of medically necessary care expected", val: "LOS 4–6 days — septic shock + multi-organ dysfunction" },
                      { text: "IP-level service intensity required",                val: "IV vasopressor + hemodynamic monitoring + serial labs" },
                      { text: "OBS status clinically unsafe",                       val: "Vasopressor dependency = explicit contra-indication to OBS" },
                    ].map((c, i) => (
                      <div key={i} style={{ display: "flex", gap: 6, marginBottom: 5, alignItems: "flex-start" }}>
                        <span style={{ color: "#059669", fontWeight: 700, fontSize: 10, flexShrink: 0 }}>✓</span>
                        <div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#1a1a1a", fontWeight: 600 }}>{c.text}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555", fontStyle: "italic" }}>{c.val}</div>
                        </div>
                      </div>
                    ))}
                    <div style={{ marginTop: 6 }}>
                      <CernerBtn primary={attestSigned} onClick={() => setAttestSigned(true)}>
                        {attestSigned ? "✓ Attestation Signed" : "Sign Two-Midnight Attestation"}
                      </CernerBtn>
                    </div>
                  </div>
                )}
                {criteriaTab === 'iq' && (
                  <div style={{ padding: "8px 10px", background: "#f0f6ff" }}>
                    {[
                      { text: "Vasopressor for MAP ≥65 mmHg", val: "Norepinephrine 0.08 mcg/kg/min" },
                      { text: "Lactate ≥2 mmol/L",            val: "4.2 mmol/L — 2× threshold" },
                      { text: "Organ dysfunction ≥2 systems",  val: "Cardiovascular + Renal + CNS" },
                    ].map((c, i) => (
                      <div key={i} style={{ display: "flex", gap: 6, marginBottom: 5 }}>
                        <span style={{ color: "#059669", fontWeight: 700, fontSize: 10, flexShrink: 0 }}>✓</span>
                        <div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 600, color: "#1a1a1a" }}>{c.text}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555", fontStyle: "italic" }}>{c.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {criteriaTab === 'mcg' && (
                  <div style={{ padding: "8px 10px", background: "#fffbeb" }}>
                    {[
                      { title: "Vasopressor use", text: "Maximum severity tier — IP medical necessity automatic" },
                      { title: "AKI in sepsis",   text: "Organ failure + renal dose adjustment required" },
                      { title: "CNS dysfunction", text: "Sepsis-associated — q4h neuro monitoring required" },
                    ].map((c, i) => (
                      <div key={i} style={{ display: "flex", gap: 6, marginBottom: 5 }}>
                        <span style={{ color: "#059669", fontWeight: 700, fontSize: 10, flexShrink: 0 }}>✓</span>
                        <div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700 }}>{c.title}</div>
                          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#555" }}>{c.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Recommendation summary ── */}
              <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#111", fontWeight: 600, marginBottom: 8, lineHeight: 1.5 }}>
                All criteria met — Inpatient admission appropriate:
              </div>
              {[
                { icon: "💊", text: "Vasopressor-dependent — Norepinephrine 0.08 mcg/kg/min active" },
                { icon: "📅", text: "Expected LOS 4–6 days — Two-Midnight criteria satisfied" },
                { icon: "🫀", text: "3 organ dysfunctions: renal · circulatory · CNS" },
              ].map((b, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 10px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 4, marginBottom: 5 }}>
                  <span style={{ fontSize: 13, flexShrink: 0 }}>{b.icon}</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#374151", lineHeight: 1.5 }}>{b.text}</span>
                </div>
              ))}

              <div style={{ marginTop: 12 }}>
                <button
                  onClick={() => setConverted(true)}
                  style={{
                    width: "100%", padding: "10px 0", background: "linear-gradient(180deg,#059669,#047857)",
                    color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 11,
                    fontWeight: 700, cursor: "pointer", letterSpacing: 0.3,
                  }}
                >✓ Convert to Inpatient</button>
              </div>
            </div>
          ) : (
            /* ── Note completion CDI ── */
            <div>
              <div style={{ padding: "6px 10px", background: "#ecfdf5", border: "1px solid #6ee7b7", marginBottom: 14, display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 13 }}>✓</span>
                <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#065f46", fontWeight: 700 }}>Status converted — now completing your note</span>
              </div>

              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#555", marginBottom: 12, lineHeight: 1.6 }}>
                AI found <strong>3 diagnoses</strong> in your chart not yet in your note. Answer Yes or No — the note on the left updates instantly.
              </div>

              {cdiCards.map((card, idx) => {
                const ans = answers[card.key];
                const isYes = ans && ans.includes(idx === 0 ? "R65.21" : idx === 1 ? "N17.9" : "G93.41");
                const isNo  = ans && !isYes;

                if (ans) {
                  return (
                    <div key={card.key} style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 10px", background: isYes ? "#f0fdf4" : "#f9fafb", border: `1px solid ${isYes ? "#6ee7b7" : "#e5e7eb"}`, marginBottom: 6 }}>
                      <span style={{ fontSize: 14, flexShrink: 0 }}>{isYes ? "✓" : "–"}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "'Courier New', monospace", fontSize: 9.5, color: isYes ? "#065f46" : "#9ca3af", textDecoration: isNo ? "line-through" : "none" }}>{card.add}</div>
                      </div>
                      <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: isYes ? "#059669" : "#9ca3af", fontWeight: 700, flexShrink: 0 }}>{isYes ? "Yes — added" : "No — skipped"}</span>
                    </div>
                  );
                }

                return (
                  <div key={card.key} style={{ border: "1px solid #e5e7eb", background: "#fff", padding: "12px 12px", marginBottom: 10, borderLeft: "3px solid #7c3aed" }}>
                    {/* Evidence */}
                    <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6 }}>📡 {card.evidence}</div>
                    {/* Question */}
                    <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#111", fontWeight: 600, marginBottom: 10, lineHeight: 1.5 }}>{card.gap}</div>
                    {/* Note preview — styled exactly like the left-panel "added" block */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontFamily: "Tahoma", fontSize: 7.5, color: "#059669", fontWeight: 700, marginBottom: 3, textTransform: "uppercase", letterSpacing: 0.3 }}>
                        ← if Yes, adds to your note:
                      </div>
                      <div style={{ background: "#f0fdf4", border: "1px solid #6ee7b7", borderLeft: "3px solid #6ee7b7", padding: "6px 10px" }}>
                        {card.noteLines.map((line, i) => (
                          <div key={i} style={{ fontFamily: "'Courier New', monospace", fontSize: 9.5, color: "#065f46", fontWeight: i === 0 ? 700 : 400, lineHeight: 1.65 }}>{line}</div>
                        ))}
                      </div>
                    </div>
                    {/* Yes / No */}
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={card.onYes} style={{
                        flex: 1, padding: "8px 0", background: "linear-gradient(180deg,#059669,#047857)",
                        color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 11,
                        fontWeight: 700, cursor: "pointer", letterSpacing: 0.3,
                      }}>Yes</button>
                      <button onClick={card.onNo} style={{
                        flex: 1, padding: "8px 0", background: "#fff", color: "#6b7280",
                        border: "1px solid #d1d5db", fontFamily: "Tahoma", fontSize: 11, cursor: "pointer",
                      }}>No</button>
                    </div>
                  </div>
                );
              })}

              {diagAnswered === 3 && (
                <div style={{ marginTop: 10, padding: "10px 12px", background: "#ecfdf5", border: "1px solid #6ee7b7" }}>
                  <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>✓ Note complete — diagnoses + procedures documented</div>
                  <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#047857", lineHeight: 1.6 }}>
                    DRG {deriveDRG(answers).drg} · {deriveDRG(answers).label} · wt {deriveDRG(answers).wt}<br />
                    Proceed to ④ Morning Rounds →
                  </div>
                </div>
              )}

              {/* ── ICD-10 Live Summary Table ── */}
              {(() => {
                const codes = deriveICDCodes(answers);
                const docCount = codes.filter(c => c.documented).length;
                return (
                  <div style={{ marginTop: 14, border: "1px solid #c4b5fd" }}>
                    <div style={{ padding: "6px 10px", background: "linear-gradient(180deg,#ede9fe,#ddd6fe)", borderBottom: "1px solid #c4b5fd", display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#5b21b6", textTransform: "uppercase", letterSpacing: 0.3 }}>ICD-10 Summary</span>
                      <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed" }}>· {docCount}/{codes.length} documented</span>
                      <span style={{ marginLeft: "auto", fontFamily: "Courier New", fontSize: 8.5, color: "#888" }}>CMS MS-DRG V43.1 · live</span>
                    </div>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "#f3f0ff" }}>
                          {["ICD-10", "Diagnosis", "Type", "Source", ""].map(h => (
                            <th key={h} style={{ padding: "3px 6px", textAlign: "left", borderBottom: "1px solid #e9d5ff", color: "#5b21b6", fontSize: 7.5, fontWeight: 700, fontFamily: "Tahoma", whiteSpace: "nowrap" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {codes.map(c => (
                          <tr key={c.code} style={{ background: c.documented ? "#f0fdf4" : "#fffbeb" }}>
                            <td style={{ padding: "3px 6px", fontFamily: "Courier New", fontSize: 9, fontWeight: 700, color: "#003366", borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>{c.code}</td>
                            <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8.5, color: "#333", borderBottom: "1px solid #f0eeff" }}>{c.desc}</td>
                            <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>
                              <span style={{
                                background: c.type === "MCC" ? "#fef2f2" : "#fff7ed",
                                border: `1px solid ${c.type === "MCC" ? "#fca5a5" : "#fed7aa"}`,
                                color: c.type === "MCC" ? "#cc0000" : "#cc6600",
                                fontSize: 7.5, fontWeight: 700, padding: "0 4px", fontFamily: "Tahoma",
                              }}>{c.type}</span>
                            </td>
                            <td style={{ padding: "3px 6px", fontFamily: "Tahoma", fontSize: 8, color: "#666", fontStyle: c.source.startsWith("CDI") ? "italic" : "normal", borderBottom: "1px solid #f0eeff", whiteSpace: "nowrap" }}>{c.source}</td>
                            <td style={{ padding: "3px 6px", textAlign: "center", borderBottom: "1px solid #f0eeff", width: 22 }}>
                              {c.documented
                                ? <span style={{ color: "#059669", fontWeight: 700, fontSize: 11 }}>✓</span>
                                : <span style={{ color: "#d97706", fontSize: 11 }}>⏳</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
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

// ─── STEP 4: Day 1 Rounds + CDI Gaps ─────────────────────────────────────────
function DailyRoundsContent({ globalAnswers, setGlobalAnswers }) {
  const [cdiAnswers, setCdiAnswers] = useState({});
  const [fhirDone, setFhirDone] = useState(false);
  const [expandedEvidence, setExpandedEvidence] = useState({});
  const toggleEvidence = (key) => setExpandedEvidence(prev => ({ ...prev, [key]: !prev[key] }));

  // Auto-advance after 1.5s — simulates overnight results arriving
  useEffect(() => {
    const t = setTimeout(() => setFhirDone(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const recordCdiAnswer = (key, val) => {
    setCdiAnswers(p => ({ ...p, [key]: val }));
    setGlobalAnswers && setGlobalAnswers(prev => ({ ...prev, [key]: val }));
  };

  // 2 targeted Day 1 queries — new results now available from overnight
  const cdiGaps = [
    {
      key: "q4", code: "N39.0 + B96.20", desc: "UTI source + Organism", type: "—",
      question: "Urine culture finalized: E. coli ESBL+ >100K CFU/mL. Please add UTI (N39.0) as the sepsis source and the organism E. coli ESBL+ (B96.20) to today's A&P — needed for coding specificity and payer denial defense.",
      dictText: "UTI (N39.0) confirmed as primary sepsis source. Urine culture: E. coli ESBL+ >100K CFU/mL (B96.20). De-escalating to Meropenem per sensitivity.",
      options: [
        "UTI (N39.0) — primary sepsis source confirmed. E. coli ESBL+ (B96.20) >100K CFU/mL. Meropenem started per sensitivity.",
        "UTI (N39.0) confirmed. Organism E. coli ESBL+ (B96.20) documented. Continuing coverage pending full sensitivity review.",
        "Will document UTI source and organism in tomorrow's note once culture reviewed in full.",
      ]
    },
    {
      key: "q5", code: "E87.2", desc: "Metabolic Acidosis", type: "CC",
      question: "VBG from overnight: pH 7.28, HCO3 16 mEq/L, anion gap 18. This is consistent with Metabolic Acidosis (E87.2). Can you add this to today's A&P as a separately addressed complication of septic shock?",
      dictText: "Metabolic Acidosis (E87.2) — anion gap acidosis from lactic acidosis in setting of septic shock. pH 7.28, HCO3 16, AG 18. Trending toward correction with resuscitation.",
      options: [
        "Metabolic Acidosis (E87.2) — anion gap acidosis, lactic origin. pH 7.28, HCO3 16, AG 18. Improving with resuscitation.",
        "Metabolic Acidosis (E87.2) — resolving. Bicarb trending up; will continue to monitor.",
        "Not documenting separately — pH abnormality is transient and addressed within sepsis management.",
      ]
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
  const overnightAnswered = overnightCards.filter(c => cdiAnswers[c.key]).length;

  // ── Build the living progress note ────────────────────────────────────────
  const ga = globalAnswers || {};
  const q4Yes = cdiAnswers.q4 && cdiAnswers.q4.includes("N39.0");
  const q5Yes = cdiAnswers.q5 && cdiAnswers.q5.includes("E87.2");
  const q6Yes = cdiAnswers.q6 && cdiAnswers.q6.includes("wean");

  const progressNoteBlocks = [
    {
      id: "header",
      lines: ["PROGRESS NOTE — DAY 1", "04/16/2026 08:15 · Patel, Anil MD · 4W-412"],
      style: "meta",
    },
    {
      id: "stable",
      lines: [
        "SUBJECTIVE: Less confused overnight. Fevers resolved.",
        "MAP improving on reduced vasopressor.",
        "",
        "OBJECTIVE:",
        "T 37.9°C · HR 94 · BP 118/72 · MAP 79",
        "Norepi 0.04 mcg/kg/min (weaned from 0.08)",
        "Lactate 2.1 ↓ · Creatinine 2.6 ↓ · WBC 14.2 ↓",
        "",
        "A/P:",
        "1. Septic Shock — improving. Vasopressor wean ongoing.",
      ],
      style: "normal",
    },
    ...(q4Yes ? [{
      id: "q4",
      lines: [
        "2. UTI — SEPSIS SOURCE CONFIRMED (N39.0).",
        "   E. coli ESBL+ >100K CFU/mL (B96.20).",
        "   De-escalating to Meropenem per sensitivity.",
      ],
      style: "added",
    }] : [{
      id: "q4-pending",
      lines: ["2. Infection source — PENDING (culture finalized)."],
      style: "pending",
    }]),
    ...(q5Yes ? [{
      id: "q5",
      lines: [
        "3. METABOLIC ACIDOSIS (E87.2).",
        "   pH 7.28→7.31, HCO3 16→18. Improving with resuscitation.",
      ],
      style: "added",
    }] : []),
    ...(q6Yes ? [{
      id: "q6",
      lines: [
        "4. Vasopressor wean — Norepi 0.04 mcg/kg/min.",
        "   MAP 79 sustained ×2h. Continue wean protocol.",
      ],
      style: "added",
    }] : []),
  ];

  const noteStyleMap2 = {
    meta:    { bg: "transparent", border: "transparent", color: "#888", fw: 400 },
    normal:  { bg: "transparent", border: "transparent", color: "#222", fw: 400 },
    added:   { bg: "#f0fdf4",     border: "#6ee7b7",     color: "#065f46", fw: 400 },
    pending: { bg: "#fffbeb",     border: "#fcd34d",     color: "#92400e", fw: 400 },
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
              {progressNoteBlocks.map(block => {
                const s = noteStyleMap2[block.style];
                return (
                  <div key={block.id} style={{
                    marginBottom: 8,
                    paddingLeft: (block.style === "added" || block.style === "pending") ? 10 : 0,
                    borderLeft: `3px solid ${s.border}`,
                    background: s.bg,
                    paddingTop: (block.style === "added" || block.style === "pending") ? 4 : 0,
                    paddingBottom: (block.style === "added" || block.style === "pending") ? 4 : 0,
                    paddingRight: (block.style === "added" || block.style === "pending") ? 8 : 0,
                  }}>
                    {block.lines.filter(l => l !== "").map((line, i) => (
                      <div key={i} style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: s.color, fontWeight: i === 0 && block.style === "added" ? 700 : s.fw, lineHeight: 1.65 }}>
                        {line}
                      </div>
                    ))}
                    {block.style === "added" && (
                      <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#059669", marginTop: 2, opacity: 0.8 }}>✓ Added to note by Docstribe</div>
                    )}
                  </div>
                );
              })}
              {/* Pending placeholders for unanswered */}
              {overnightCards.filter(c => !cdiAnswers[c.key] && c.key !== "q6").map(c => (
                <div key={c.key} style={{ marginBottom: 6, paddingLeft: 10, borderLeft: "3px dashed #d1d5db", opacity: 0.4 }}>
                  <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: "#9ca3af" }}>
                    {c.key === "q4" ? "2. UTI source — awaiting your input…" : "3. Metabolic Acidosis — awaiting your input…"}
                  </div>
                </div>
              ))}
            </div>
            {/* DRG footer */}
            {(() => {
              const drg = deriveDRG({ ...ga, ...cdiAnswers });
              return (
                <div style={{ padding: "7px 14px", background: drg.bg, borderTop: `2px solid ${drg.border}`, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontFamily: "Courier New", fontSize: 14, fontWeight: 700, color: drg.color }}>DRG {drg.drg}</span>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9.5, color: drg.color }}>{drg.label} · wt {drg.wt}</span>
                  <span style={{ marginLeft: "auto", fontFamily: "Tahoma", fontSize: 8.5, color: "#888" }}>Updates as you add to note ↑</span>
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
                Morning Rounds · {overnightAnswered}/3 added
              </span>
              <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: "#a5f3fc" }} />
            </div>

            <div style={{ padding: "14px 14px", flex: 1 }}>
              <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#555", marginBottom: 12, lineHeight: 1.6 }}>
                Overnight results are in. <strong>3 new findings</strong> should be added to today's progress note:
              </div>

              {overnightCards.map((card) => {
                const ans = cdiAnswers[card.key];
                const isYes = ans && !ans.startsWith("No");
                const isNo  = ans && ans.startsWith("No");

                if (ans) {
                  return (
                    <div key={card.key} style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 10px", background: isYes ? "#f0fdf4" : "#f9fafb", border: `1px solid ${isYes ? "#6ee7b7" : "#e5e7eb"}`, marginBottom: 6 }}>
                      <span style={{ fontSize: 13, flexShrink: 0 }}>{isYes ? "✓" : "–"}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: isYes ? "#065f46" : "#9ca3af", fontWeight: 600, textDecoration: isNo ? "line-through" : "none" }}>
                          {card.finding.split(" · ")[0]}
                        </div>
                      </div>
                      <span style={{ fontFamily: "Tahoma", fontSize: 8.5, color: isYes ? "#059669" : "#9ca3af", fontWeight: 700, flexShrink: 0 }}>{isYes ? "Added" : "Skipped"}</span>
                    </div>
                  );
                }

                const evOpen = !!expandedEvidence[card.key];
                return (
                  <div key={card.key} style={{ border: "1px solid #e5e7eb", background: "#fff", marginBottom: 10, borderLeft: "3px solid #7c3aed" }}>
                    <div style={{ padding: "12px 12px 10px 12px" }}>
                      <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#7c3aed", fontWeight: 700, marginBottom: 6 }}>📡 {card.finding}</div>
                      <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#111", fontWeight: 600, marginBottom: 10, lineHeight: 1.5 }}>{card.question}</div>

                      {/* Evidence toggle */}
                      <button
                        onClick={() => toggleEvidence(card.key)}
                        style={{
                          display: "flex", alignItems: "center", gap: 4,
                          background: "none", border: "none", cursor: "pointer",
                          fontFamily: "Tahoma", fontSize: 8.5, color: "#6b7280",
                          padding: 0, marginBottom: 10,
                        }}
                      >
                        <span style={{ fontSize: 8, transition: "transform 0.15s", display: "inline-block", transform: evOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                        {evOpen ? "Hide evidence" : "See evidence"}
                      </button>

                      {/* Evidence panel */}
                      {evOpen && card.evidence && (
                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 3, padding: "9px 10px", marginBottom: 10 }}>
                          {/* Source header */}
                          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#475569", fontWeight: 700, marginBottom: 7, textTransform: "uppercase", letterSpacing: 0.4 }}>
                            🔬 {card.evidence.source}
                          </div>
                          {/* Rows table */}
                          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 8 }}>
                            <tbody>
                              {card.evidence.rows.map((row, ri) => {
                                const flagColor = row.flag === "S" ? "#059669" : row.flag === "R" ? "#dc2626" : (row.flag === "H" || row.flag === "L") ? "#d97706" : null;
                                return (
                                  <tr key={ri} style={{ borderBottom: "1px solid #e2e8f0" }}>
                                    <td style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#64748b", padding: "3px 6px 3px 0", width: "32%", verticalAlign: "top" }}>{row.label}</td>
                                    <td style={{ fontFamily: "'Courier New', monospace", fontSize: 8.5, color: "#1e293b", padding: "3px 0", verticalAlign: "top" }}>
                                      {row.value}
                                      {row.flag && (
                                        <span style={{ marginLeft: 5, fontFamily: "Tahoma", fontSize: 7.5, fontWeight: 700, color: "#fff", background: flagColor, padding: "1px 5px", borderRadius: 2 }}>
                                          {row.flag}
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                          {/* Clinical narrative */}
                          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, color: "#334155", lineHeight: 1.55, marginBottom: 6 }}>
                            {card.evidence.clinical}
                          </div>
                          {/* ICD codes */}
                          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 8, color: "#7c3aed", background: "#ede9fe", padding: "4px 8px", borderRadius: 2 }}>
                            {card.evidence.codes}
                          </div>
                        </div>
                      )}

                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={card.onYes} style={{
                          flex: 1, padding: "7px 0", background: "linear-gradient(180deg,#059669,#047857)",
                          color: "#fff", border: "none", fontFamily: "Tahoma", fontSize: 10,
                          fontWeight: 700, cursor: "pointer",
                        }}>+ {card.yesLabel}</button>
                        <button onClick={card.onNo} style={{
                          padding: "7px 14px", background: "#f9fafb", color: "#9ca3af",
                          border: "1px solid #e5e7eb", fontFamily: "Tahoma", fontSize: 10, cursor: "pointer",
                        }}>{card.noLabel}</button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {overnightAnswered === 3 && (
                <div style={{ marginTop: 8, padding: "10px 12px", background: "#ecfdf5", border: "1px solid #6ee7b7" }}>
                  <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>✓ Progress note complete</div>
                  <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#047857", lineHeight: 1.6 }}>
                    DRG {deriveDRG({ ...ga, ...cdiAnswers }).drg} · {deriveDRG({ ...ga, ...cdiAnswers }).label}<br />
                    Proceed to ⑤ Outcome →
                  </div>
                </div>
              )}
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
        <DocstribeOverlay title="CDI Gaps — Overnight Analysis · 2 New Queries" priority="HIGH">
          <div style={{ background: "#fffbeb", border: "1px solid #d97706", padding: "4px 7px", fontSize: 9.5, color: "#92400e", marginBottom: 7 }}>
            <strong>Triggered by:</strong> Urine culture finalized (E. coli ESBL+) · VBG overnight (pH 7.28)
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
    <div style={{ border: "2px solid #cc0000", marginBottom: 4, marginTop: 4 }}>
      <div style={{ background: "linear-gradient(180deg,#cc2200,#991100)", padding: "4px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#fff", letterSpacing: 0.5 }}>
          ⚠ DOCSTRIBE ALERT — Conversion Criteria Met
        </span>
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "rgba(255,255,255,.7)" }}>Two-Midnight threshold crossed · Inpatient level of care required</span>
      </div>
      <div style={{ background: "#fff5f5", padding: "8px 10px", display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "center" }}>
        {/* Signals */}
        <div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#cc0000", marginBottom: 5 }}>Clinical Signals Detected:</div>
          <CernerTable
            headers={["Signal", "Value", "Criterion Met"]}
            rows={[
              ["Sepsis + Organ Dysfunction", "qSOFA 3/3 · Lactate 4.2", "✅ InterQual Level 4"],
              ["AKI Stage II", "Cr 2.8 (baseline 1.4)", "✅ CC/MCC eligible"],
              ["Vasopressor Requirement", "Norepinephrine started", "✅ Septic Shock"],
              ["Two-Midnight Clock", ">2 midnights expected", "✅ CMS §412.3 met"],
            ]}
          />
        </div>
        {/* Arrow */}
        <div style={{ textAlign: "center", padding: "0 6px" }}>
          <div style={{ fontSize: 22, color: "#cc0000", fontWeight: 700, lineHeight: 1 }}>→</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 8, color: "#666", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 }}>One Action</div>
        </div>
        {/* Action box */}
        <div style={{ border: "2px solid #003366", background: "#f0f4fb", padding: "10px 12px" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#003366", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 5, borderBottom: "1px solid #aab8c8", paddingBottom: 4 }}>Physician Action Required</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 12, fontWeight: 700, color: "#003366", marginBottom: 6 }}>Convert Status → Inpatient</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#333", lineHeight: 1.6 }}>
            Sign the inpatient admission order.<br />
            Docstribe handles: DRG baseline, CDI query #1, InterQual pre-auth, and attestation language.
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
              <ContentRouter step={step} setStep={setStep} section={resolveSection()} globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />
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
