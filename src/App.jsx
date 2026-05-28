import { useState, useEffect } from "react";
import SmartFhirLive from "./SmartFhirLive";

// ═══════════════════════════════════════════════════════════════════════════
// CERNER POWERCHART — Faithful Desktop Application Replica
// with Docstribe AI Smart Application Overlay
// ═══════════════════════════════════════════════════════════════════════════

const STEPS = [
  { id: 0, label: "OBS: Note + SEP-1" },
  { id: 1, label: "FHIR Data Feed" },
  { id: 2, label: "ICD + CDI Triggers" },
  { id: 3, label: "Convert → Inpatient" },
  { id: 4, label: "Day 1: Rounds + CDI" },
  { id: 5, label: "DRG Dashboard" },
  { id: 6, label: "Discharge + Claim" },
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
        📋 PowerChart - SHARMA, RAJESH - 00847293 - UHS Medical Center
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
          SHARMA, RAJESH
        </div>
        <div style={{ fontSize: 10, color: "#445566", marginTop: 1 }}>
          DOB: 03/15/1958 &nbsp; Age: 68Y &nbsp; Sex: M
        </div>
      </div>

      {/* Info grid */}
      <div style={{
        display: "grid", gridTemplateColumns: "auto auto auto auto auto",
        gap: "0px 16px", alignItems: "center", flex: 1,
      }}>
        {[
          { label: "MRN:", value: "00847293" },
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

      {/* Status + Allergy */}
      <div style={{
        display: "flex", flexDirection: "column", gap: 3,
        justifyContent: "center", marginLeft: 10,
      }}>
        <div style={{
          background: step >= 3 ? "#003366" : step >= 2 ? "#b8860b" : "#cc0000",
          color: "#fff", padding: "1px 8px", borderRadius: 2,
          fontSize: 10, fontWeight: 700, textAlign: "center",
        }}>{status}</div>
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
      { id: "drg", label: "DRG Engine", badge: step >= 6 },
      { id: "twomid", label: "Two-Midnight", badge: step >= 3 },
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

function ContentRouter({ step, section, globalAnswers, setGlobalAnswers }) {
  if (section === "workflow") return <WorkflowContent />;
  if (section === "iview" || section === "vitals") return <IViewContent />;
  if (section === "cdi") return step >= 5 ? <CDI2Content /> : <CDI1Content />;
  if (section === "drg") return <DRGContent step={step} />;
  if (section === "twomid") return <TwoMidnightContent />;
  if (section === "agents") return <SmartFhirLive />;
  if (section === "labs" || section === "results") return <LabsContent />;
  if (section === "orders") return <OrdersContent step={step} />;
  if (section === "notes" || section === "doc") return <NotesContent step={step} />;

  const panels = {
    0: <ObsNoteContent />,
    1: <FHIRFeedContent />,
    2: <ICDTriggerContent />,
    3: <ConvertToIPContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />,
    4: <DailyRoundsContent globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />,
    5: <DRGDashboardContent globalAnswers={globalAnswers} />,
    6: <DischargeContent globalAnswers={globalAnswers} />,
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
            UHS SCALE PROJECTION
          </div>
          <div style={{ fontSize: 11, lineHeight: 1.7, color: "#333" }}>
            Net Impact per sepsis encounter: <strong>+$21,700</strong><br />
            Estimated sepsis cases/year (UHS network): <strong>~2,400</strong><br />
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

// ─── STEP 0: OBS Note + SEP-1 Bundle ────────────────────────────────────────
function ObsNoteContent() {
  const sep1 = [
    { item: "Lactate measurement", window: "3-hr", done: true, time: "16:55", note: "4.2 mmol/L — HH" },
    { item: "Blood cultures ×2 before abx", window: "3-hr", done: true, time: "16:52", note: "Drawn. Pending 48h incubation" },
    { item: "Broad-spectrum antibiotics", window: "3-hr", done: true, time: "17:08", note: "Vanc + Pip/Tazo started" },
    { item: "IVF 30 mL/kg crystalloid bolus", window: "3-hr", done: true, time: "17:15", note: "2,100 mL NS — infusing" },
    { item: "Vasopressor if MAP <65", window: "6-hr", done: true, time: "19:30", note: "Norepinephrine gtt started" },
    { item: "Repeat lactate if initial >2", window: "6-hr", done: false, time: "—", note: "Due at 22:55" },
    { item: "Reassess volume status post-IVF", window: "6-hr", done: false, time: "—", note: "Pending nursing assessment" },
  ];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <CernerSection title="Observation Note — Patel, Anil MD · 04/15/2026 16:47">
          <pre style={{ fontFamily: "'Courier New', monospace", fontSize: 10, lineHeight: 1.65, color: "#333", whiteSpace: "pre-wrap", margin: 0, border: "1px solid #dde4ec", padding: 6, background: "#fdfdfd" }}>
{`CHIEF COMPLAINT: Fever, AMS, hypotension ×6h

HISTORY: 68M with T2DM (A1c 8.2), HTN, CKD3
(baseline Cr 1.4), s/p CABG 2019. Presents with
high-grade fever, progressive confusion, and
hypotension. Decreased UO ×12h per family.
Denies CP, SOB.

VITALS: T 103.2F · HR 118 · BP 82/54
        RR 26 · SpO2 91% RA · GCS 13 (E3V4M6)
        MAP: 63 mmHg

EXAM: Ill-appearing, diaphoretic.
  CV: Tachycardic, no murmur
  Pulm: Tachypneic, bibasilar crackles
  Abd: Mild suprapubic TTP, no guarding
  Neuro: Oriented ×1, follows simple commands

A/P:
1. SEPSIS — source: UTI vs PNA
   → SEP-1 bundle initiated (3h targets)
   → Vancomycin + Pip/Tazo ordered
   → IVF 30 mL/kg bolus running
2. HYPOTENSION — fluid challenge in progress
3. AMS — likely sepsis-associated
4. AKI — Cr trending pending (baseline 1.4)

STATUS: OBSERVATION — pending clinical response`}
          </pre>
        </CernerSection>
        <CernerSection title="SEP-1 Bundle Tracker — CMS Quality Measure">
          <div style={{ marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
            <AIPulse label="SEP-1 MONITORING ACTIVE" color="amber" />
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Clock: T+0h 04/15 16:47</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8" }}>
            <thead>
              <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
                {["Bundle Element", "Window", "Status", "Time", "Result"].map(h => (
                  <th key={h} style={{ padding: "2px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sep1.map((r, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb" }}>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9.5 }}>{r.item}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: r.window === "3-hr" ? "#003366" : "#7a5200", fontWeight: 600 }}>{r.window}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: r.done ? "#059669" : "#d97706" }}>{r.done ? "✅ Done" : "⏳ Pending"}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9 }}>{r.time}</td>
                  <td style={{ padding: "2px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#444" }}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CernerSection>
      </div>
      <DocstribeOverlay title="Note Ingestion Complete — Docstribe Analysis Started" priority="HIGH">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 8 }}>
          {[
            { l: "Note Parsed", v: "✓ Done", c: "#059669" },
            { l: "SIRS Criteria", v: "3/4 MET", c: "#cc0000" },
            { l: "qSOFA Score", v: "3/3", c: "#cc0000" },
            { l: "FHIR Fetch", v: "⟳ Live", c: "#7c3aed", pulse: true },
            { l: "CDI Engine", v: "⟳ Queued", c: "#d97706", pulse: true },
          ].map(k => (
            <div key={k.l} style={{ border: "1px solid #aab8c8", padding: "5px 6px", textAlign: "center", background: "#faf7ff" }}>
              <div style={{ fontSize: 8, color: "#666" }}>{k.l}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: k.c, fontFamily: "Courier New", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                {k.pulse && <span style={{ width: 6, height: 6, borderRadius: 3, background: k.c, animation: "pulse 1s infinite", display: "inline-block" }} />}
                {k.v}
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10, color: "#444", lineHeight: 1.7 }}>
          Docstribe has parsed the OBS note and identified <strong>3 SIRS criteria</strong>, <strong>qSOFA 3/3</strong>, and a clinical picture consistent with sepsis requiring FHIR data enrichment.
          Initiating real-time pull from Cerner FHIR R4 endpoint for labs, radiology, medications, and vitals.
          SEP-1 bundle is <strong>80% complete</strong> — 2 elements pending within the 6-hour window.
        </div>
      </DocstribeOverlay>
    </div>
  );
}

// ─── STEP 1: FHIR Data Feed ──────────────────────────────────────────────────
function FHIRFeedContent() {
  const [visible, setVisible] = useState(3);
  useEffect(() => {
    if (visible < 8) {
      const t = setTimeout(() => setVisible(v => v + 1), 600);
      return () => clearTimeout(t);
    }
  }, [visible]);

  const resources = [
    { type: "Observation", code: "WBC [#/vol] Serum (LOINC 6690-2)", time: "16:52", value: "18.4 K/µL", flag: "H", ai: "Leukocytosis → SIRS criterion #1 ✓ · Confirms infectious process" },
    { type: "Observation", code: "Lactate [Moles/vol] Blood (LOINC 2524-7)", time: "16:55", value: "4.2 mmol/L", flag: "HH", ai: "Lactate ≥4 → Septic Shock threshold (R65.21) · CDI Query Q1 triggered" },
    { type: "Observation", code: "Creatinine [Mass/vol] Serum (LOINC 2160-0)", time: "16:52", value: "2.8 mg/dL (↑ from 1.4 base)", flag: "H", ai: "100% rise from baseline → AKI Stage II (N17.9) · CDI Query Q2 triggered" },
    { type: "Observation", code: "Procalcitonin [Mass/vol] Serum (LOINC 75241-0)", time: "17:10", value: "8.7 ng/mL", flag: "HH", ai: "PCT >2.0 → High bacterial sepsis specificity · SEP-1 documentation support" },
    { type: "Observation", code: "pH Venous blood (LOINC 2746-6) + HCO3 (LOINC 1963-8)", time: "17:20", value: "pH 7.28 · HCO3 16 mEq/L", flag: "L", ai: "Met gap acidosis → Metabolic Acidosis (E87.2) · Organ dysfunction — CC eligible" },
    { type: "DiagnosticReport", code: "CT Chest/Abdomen/Pelvis w/contrast (CPT 74178)", time: "17:45", value: "Bibasilar infiltrates · No abscess", flag: "ABN", ai: "Infiltrates: supports PNA (J18.9) as sepsis source · CDI Query Q4 triggered" },
    { type: "MedicationRequest", code: "Norepinephrine 4mg/250mL NS infusion (RxNorm 7512)", time: "19:30", value: "0.08 mcg/kg/min — ACTIVE", flag: "ACT", ai: "Vasopressor initiated → UPGRADE to Septic Shock (R65.21) · MCC confirmed" },
    { type: "MedicationAdministration", code: "Vancomycin 1.5g IV + Piperacillin-Tazobactam 2.25g IV", time: "17:08", value: "Both administered — CKD dose-adjusted", flag: "OK", ai: "Abx administration → SEP-1 3h element #3 ✓ · Document renal dose adj. for AKI link" },
  ];

  const colorMap = { HH: "#cc0000", H: "#cc6600", L: "#0066cc", ABN: "#cc0000", ACT: "#7c3aed", OK: "#059669" };

  return (
    <div>
      <CernerSection title="FHIR R4 Clinical Data Feed — Live Ingestion from Cerner CDR">
        <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
          <AIPulse label="LIVE — HL7 FHIR R4 · Cerner CDR API" color="green" />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Patient: 00847293 · Encounter: 2026-0415-1847 · {visible}/{resources.length} resources loaded</span>
          {visible < resources.length && <AIPulse label="Streaming..." color="amber" />}
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8" }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)", position: "sticky", top: 0 }}>
              {["Resource", "Clinical Code (FHIR)", "Time", "Value", "Flag", "Docstribe Interpretation"].map(h => (
                <th key={h} style={{ padding: "3px 5px", textAlign: "left", borderBottom: "1px solid #99aabb", color: "#003366", fontSize: 9, fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {resources.slice(0, visible).map((r, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb", animation: i === visible - 1 ? "fadeIn 0.4s ease" : "none" }}>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec" }}>
                  <span style={{ background: r.type === "DiagnosticReport" ? "#f0f4e0" : r.type.startsWith("Medication") ? "#f0e8ff" : "#f0f4fb", border: "1px solid #c8d4e0", padding: "1px 4px", fontSize: 8, fontWeight: 700, color: "#003366" }}>
                    {r.type.replace("MedicationAdministration", "MedAdmin").replace("MedicationRequest", "MedReq").replace("DiagnosticReport", "DxReport")}
                  </span>
                </td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#333" }}>{r.code}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 9.5 }}>{r.time}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontFamily: "Courier New", fontSize: 10, fontWeight: 600 }}>{r.value}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontWeight: 700, color: colorMap[r.flag] || "#333", textAlign: "center" }}>{r.flag}</td>
                <td style={{ padding: "3px 5px", borderBottom: "1px solid #dde4ec", fontSize: 9, color: "#5b21b6", fontStyle: "italic" }}>{r.ai}</td>
              </tr>
            ))}
            {visible < resources.length && (
              <tr>
                <td colSpan={6} style={{ padding: "4px 8px", background: "#faf7ff", fontFamily: "Tahoma", fontSize: 9, color: "#7c3aed" }}>
                  <span style={{ animation: "pulse 1s infinite", display: "inline-block" }}>●</span>
                  {" "} Fetching {resources.length - visible} more resources from Cerner FHIR endpoint...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </CernerSection>
      <DocstribeOverlay title={visible >= resources.length ? "FHIR Processing Complete — 8 Resources · 9 Clinical Signals" : "FHIR Ingestion In Progress..."} priority={visible < resources.length ? "HIGH" : undefined}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 8 }}>
          {[
            { l: "Lab Values", v: "5", sub: "3 critically abnormal", c: "#cc0000" },
            { l: "Radiology", v: "1", sub: "Bibasilar infiltrates", c: "#d97706" },
            { l: "Medications", v: "2", sub: "Vasopressor active", c: "#7c3aed" },
            { l: "ICD Candidates", v: "9", sub: "Ready for review", c: "#003366" },
            { l: "CDI Queries", v: "4", sub: "Pending physician", c: "#cc6600" },
          ].map(k => (
            <div key={k.l} style={{ border: "1px solid #aab8c8", padding: "5px 6px", textAlign: "center", background: "#faf7ff" }}>
              <div style={{ fontSize: 8, color: "#666" }}>{k.l}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: k.c, fontFamily: "Courier New" }}>{k.v}</div>
              <div style={{ fontSize: 8, color: "#666" }}>{k.sub}</div>
            </div>
          ))}
        </div>
        {visible >= resources.length && (
          <div style={{ fontSize: 10, color: "#444", lineHeight: 1.7 }}>
            FHIR ingestion complete. Docstribe has mapped <strong>8 clinical resources</strong> to <strong>9 ICD-10 candidate codes</strong>.
            Vasopressor initiation confirms <strong>Septic Shock (R65.21)</strong>.
            <strong> 4 CDI queries</strong> generated for physician. Two-Midnight evaluation: <strong style={{ color: "#059669" }}>ALL criteria met</strong>.
            Proceeding to ICD trigger + CDI query screen.
          </div>
        )}
      </DocstribeOverlay>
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

// ─── CDI Query Answer Card — Select / Write / Dictate ───────────────────────
function CDIQueryAnswerCard({ num, code, desc, type, question, options, dictText, onAnswer, answered }) {
  const [mode, setMode] = useState(null); // null | 'options' | 'write' | 'dictate'
  const [selected, setSelected] = useState(null);
  const [customText, setCustomText] = useState('');
  const [dictating, setDictating] = useState(false);
  const [dictDone, setDictDone] = useState(false);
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
      </div>
      {/* Question text */}
      <div style={{ padding: '6px 10px', fontSize: 10.5, color: '#1a1a1a', lineHeight: 1.55, borderBottom: '1px solid #e9d5ff' }}>
        {question}
      </div>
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

// ─── STEP 3: Convert to Inpatient ────────────────────────────────────────────
function ConvertToIPContent({ globalAnswers, setGlobalAnswers }) {
  const [answers, setAnswers] = useState(globalAnswers || {});
  const [converted, setConverted] = useState(false);
  const [attestSigned, setAttestSigned] = useState(false);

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
      ]
    },
    {
      key: "q2", code: "N17.9", desc: "Acute Kidney Injury", type: "CC",
      question: "Creatinine 2.8 mg/dL vs. documented baseline 1.4 mg/dL (100% rise, KDIGO Stage II). Please confirm AKI (N17.9) and note whether it is believed to be prerenal vs. intrinsic in the context of sepsis.",
      dictText: "AKI Stage II (N17.9) — prerenal, in the setting of septic shock. Creatinine doubled from baseline. Pip/Tazo dose-adjusted. Monitoring for recovery with resuscitation.",
      options: [
        "AKI Stage II (N17.9) — prerenal, sepsis-related. Creatinine 2.8 from 1.4 baseline. Pip/Tazo renally adjusted. Trending.",
        "AKI Stage I (N17.9) — mild creatinine rise; monitoring. Not yet dose-adjusting medications.",
        "Chronic rise from CKD progression — not an acute injury event at this time.",
      ]
    },
    {
      key: "q3", code: "G93.41", desc: "Metabolic Encephalopathy", type: "MCC",
      question: "GCS 13 (E3V4M6), oriented ×1, no focal neuro deficits, no prior baseline AMS. No sedation on board. Is this altered mental status consistent with Metabolic Encephalopathy (G93.41) in the setting of sepsis?",
      dictText: "Metabolic Encephalopathy (G93.41) — sepsis-associated. GCS 13, oriented ×1. No structural or toxic cause identified. AMS is a manifestation of systemic sepsis.",
      options: [
        "Yes — Sepsis-Associated Encephalopathy (G93.41). GCS 13, no structural cause, AMS consistent with systemic sepsis.",
        "Yes — Metabolic Encephalopathy (G93.41). AMS from combined acidosis + uremia from AKI, attributable to sepsis.",
        "No — AMS is mild and likely medication/fatigue effect; not a separate diagnosis.",
      ]
    },
  ];
  const answered = Object.keys(answers).length;

  if (converted) return (
    <div>
      <div style={{ background: "#ecfdf5", border: "2px solid #059669", padding: 10, marginBottom: 8 }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 13, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>
          ✓ STATUS CONVERTED — Patient Now INPATIENT · 4W-412 Bed A
        </div>
        <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#047857", lineHeight: 1.7 }}>
          Admission order signed 04/15/2026 17:30 · Patel, Anil MD<br />
          DRG engine activated · CDI baseline locked · Concurrent review submitted to Medicare<br />
          Important Message from Medicare (IM) generated · InterQual pre-auth auto-submitted · Case Management notified
        </div>
      </div>
      {(() => {
        const drg = deriveDRG(answers);
        return (
        <div style={{ background: drg.bg, border: `1px solid ${drg.border}`, padding: "6px 10px", marginBottom: 8, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ fontFamily: "Courier New", fontSize: 20, fontWeight: 700, color: drg.color }}>DRG {drg.drg}</div>
          <div>
            <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: drg.color }}>{drg.label} · Weight {drg.wt}</div>
            <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#555" }}>Locked at conversion · Drivers: {drg.drivers.join(", ")}</div>
          </div>
          {drg.drg === "872" && (
            <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#7f1d1d", marginLeft: "auto" }}>
              ⚠ Queries unanswered — DRG undercaptured. Day 1 CDI can still add diagnoses.
            </div>
          )}
        </div>
        );
      })()}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 8 }}>
        {[
          { l: "Admission DRG", v: deriveDRG(answers).drg, sub: deriveDRG(answers).label, c: deriveDRG(answers).color },
          { l: "CDI Queries Answered", v: `${answered} / 3`, sub: `${3 - answered} deferred`, c: "#7c3aed" },
          { l: "Documentation Status", v: answered >= 2 ? "Strong" : answered >= 1 ? "Partial" : "Incomplete", sub: answered >= 2 ? "Audit-defensible" : answered >= 1 ? "Gaps remain" : "Queries unanswered", c: answered >= 2 ? "#059669" : answered >= 1 ? "#d97706" : "#991b1b" },
        ].map(k => (
          <div key={k.l} style={{ border: "1px solid #aab8c8", padding: 8, textAlign: "center", background: "#f8fafc" }}>
            <div style={{ fontSize: 8.5, color: "#666", fontFamily: "Tahoma" }}>{k.l}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: k.c, fontFamily: "Courier New", lineHeight: 1.2 }}>{k.v}</div>
            <div style={{ fontSize: 8.5, color: "#888", fontFamily: "Tahoma", marginTop: 2 }}>{k.sub}</div>
          </div>
        ))}
      </div>
      <DocstribeOverlay title="Post-Conversion Actions — All Auto-Triggered">
        <CernerTable
          headers={["Action", "Status", "Detail"]}
          rows={[
            ["DRG Engine", "✅ Active", `Baseline DRG ${deriveDRG(answers).drg} locked · ${deriveDRG(answers).label}`],
            ["InterQual Pre-Auth", "✅ Submitted", "Medicare — auto-filed 17:31"],
            ["Case Management Alert", "✅ Sent", "LOS target: 4–6 days · DC planning started"],
            ["Important Message (IM)", "✅ Generated", "Medicare patient notification — within 2 days"],
            ["CDI Day 1 Monitoring", "✅ Scheduled", "Overnight gap analysis fires at 06:00"],
            ["Utilization Review", "✅ Queued", "Concurrent review criteria loaded — payer notified"],
          ]}
        />
      </DocstribeOverlay>
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {/* Left: clinical context + attestation */}
      <div>
        <CernerSection title="Clinical Decision Context — Admitting Physician">
          <div style={{ fontFamily: "Tahoma", fontSize: 10, lineHeight: 1.8, color: "#333", marginBottom: 8 }}>
            <div style={{ marginBottom: 4 }}><strong>Two-Midnight Rule:</strong>&nbsp;
              <span style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "1px 7px", color: "#065f46", fontWeight: 700, fontSize: 9 }}>✅ ALL CRITERIA MET</span>
            </div>
            <div style={{ marginBottom: 4 }}><strong>InterQual:</strong> Level 4 — Critical severity confirmed</div>
            <div style={{ marginBottom: 4 }}><strong>SOFA Score (estimated):</strong> 8–10</div>
            <div><strong>SEP-1 Bundle:</strong>&nbsp;<AIPulse label="80% complete — 2 elements pending" color="amber" /></div>
          </div>
          <div style={{ background: "#faf7ff", border: "1px solid #7c3aed", padding: 8 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#5b21b6", marginBottom: 4, textTransform: "uppercase" }}>Two-Midnight Attestation Language</div>
            <div style={{ fontSize: 10, color: "#333", fontStyle: "italic", lineHeight: 1.6, marginBottom: 7 }}>
              "I expect this patient will require inpatient hospital care spanning ≥2 midnights based on septic shock with multi-organ dysfunction requiring IV vasopressors, hemodynamic monitoring, and renal function trending. Expected LOS: 4–6 days."
            </div>
            <CernerBtn primary={attestSigned} onClick={() => setAttestSigned(true)}>
              {attestSigned ? "✓ Attestation Accepted" : "Accept Attestation Language"}
            </CernerBtn>
          </div>
        </CernerSection>
      </div>
      {/* Right: CDI query answer cards */}
      <div>
        <DocstribeOverlay title={`CDI Queries — ${answered}/3 Answered · High-Impact Diagnoses Only`} priority={answered < 1 ? "HIGH" : undefined}>
          {queries.map((q, idx) => (
            <CDIQueryAnswerCard
              key={q.key}
              num={idx + 1}
              code={q.code}
              desc={q.desc}
              type={q.type}
              question={q.question}
              options={q.options}
              dictText={q.dictText}
              onAnswer={(ans) => recordAnswer(q.key, ans)}
              answered={answers[q.key]}
            />
          ))}
          {/* ── Live DRG Meter — updates as physician answers each query ── */}
          {(() => {
            const drg = deriveDRG(answers);
            return (
              <div style={{
                border: `2px solid ${drg.border}`, background: drg.bg,
                padding: "7px 10px", margin: "6px 0",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontFamily: "Tahoma", fontSize: 9, fontWeight: 700, color: "#555", textTransform: "uppercase", letterSpacing: 0.5 }}>
                    Live DRG — Updates with Each Answer
                  </span>
                  <span style={{ fontFamily: "Courier New", fontSize: 9, color: "#888" }}>CMS MS-DRG V43.1</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ fontFamily: "Courier New", fontSize: 22, fontWeight: 700, color: drg.color, lineHeight: 1 }}>
                    DRG {drg.drg}
                  </div>
                  <div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: drg.color }}>{drg.label}</div>
                    <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#555" }}>Weight: {drg.wt}</div>
                  </div>
                </div>
                {drg.drivers.length > 0 && (
                  <div style={{ marginTop: 4, fontFamily: "Tahoma", fontSize: 9, color: drg.color }}>
                    <span style={{ fontWeight: 700 }}>Drivers: </span>{drg.drivers.join(" · ")}
                  </div>
                )}
                {answered === 0 && (
                  <div style={{ marginTop: 4, fontFamily: "Tahoma", fontSize: 9, color: "#666", fontStyle: "italic" }}>
                    Answer queries above — DRG will update in real time as each diagnosis is confirmed or declined.
                  </div>
                )}
              </div>
            );
          })()}

          <div style={{ borderTop: "1px solid #dde4ec", paddingTop: 8, marginTop: 4 }}>
            <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#555", marginBottom: 7 }}>
              {answered < 1
                ? "Use Select Response, Write, or Dictate. Each answer updates the DRG live — choose carefully."
                : `${answered} quer${answered > 1 ? "ies" : "y"} documented · DRG ${deriveDRG(answers).drg} locked at conversion · ${3 - answered} remaining.`}
            </div>
            <button onClick={() => setConverted(true)} style={{
              width: "100%", padding: "9px 8px",
              background: "linear-gradient(180deg,#003d8c,#002a63)",
              border: "2px solid #001f4a", color: "#fff",
              fontSize: 12, fontWeight: 700, fontFamily: "Tahoma",
              cursor: "pointer", letterSpacing: 0.3, marginBottom: 4,
            }}>
              ▶ CONVERT TO INPATIENT — Lock DRG {deriveDRG(answers).drg} · Sign Admission Order
            </button>
            <div style={{ fontSize: 8.5, color: "#666", textAlign: "center", fontFamily: "Tahoma" }}>
              Docstribe auto-submits: InterQual pre-auth · DRG baseline · Case Mgmt alert · Patient IM notification
            </div>
          </div>
        </DocstribeOverlay>
      </div>
    </div>
  );
}

// ─── STEP 4: Day 1 Rounds + CDI Gaps ─────────────────────────────────────────
function DailyRoundsContent({ globalAnswers, setGlobalAnswers }) {
  const [cdiAnswers, setCdiAnswers] = useState({});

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

  const completedOrders = [
    "Vancomycin 1.5g IV q12h — 2nd dose given at 04:00",
    "Pip/Tazo 2.25g IV q8h (renal-adjusted) — next dose 14:00",
    "Norepinephrine gtt weaned: 0.08 → 0.04 mcg/kg/min · MAP 79 mmHg",
    "Urine culture finalized: E. coli ESBL+ >100K CFU/mL",
    "Repeat lactate: 3.8 mmol/L (was 4.2 on admission)",
    "UO improving: 15 → 82 mL/hr over 12 hours",
    "Blood cultures ×2 — incubating, no growth at 12h",
  ];

  const pendingOrders = [
    { text: "De-escalate antibiotics: Vanc + Pip/Tazo → Meropenem per ESBL sensitivity", urgent: true },
    { text: "SEP-1 6-hour element: volume reassessment documentation — due now", urgent: true },
    { text: "Trend creatinine at 14:00 and document AKI stage response", urgent: false },
    { text: "Procalcitonin repeat — due at 17:10 today", urgent: false },
    { text: "Continue vasopressor wean if MAP maintains ≥65 × 2h", urgent: false },
  ];

  const correlations = [
    { order: "Norepinephrine gtt — active", dx: "Septic Shock (R65.21)", sev: "MCC", action: "Add to today's A&P (ongoing)", actionColor: "#cc0000", done: false },
    { order: "Pip/Tazo renally dosed", dx: "AKI — dose-adjusted (N17.9)", sev: "CC", action: "✓ In H&P + CDI Q2 answered", actionColor: "#059669", done: true },
    { order: "Insulin SSI q6h", dx: "T2DM w/ hyperglycemia (E11.65)", sev: "CC", action: "✓ In H&P — complete", actionColor: "#059669", done: true },
    { order: "Urine Cx: E. coli ESBL+", dx: "UTI source (N39.0) + Organism (B96.20)", sev: "—", action: "Add to A&P → CDI Q4 above", actionColor: "#d97706", done: false },
    { order: "VBG: pH 7.28, HCO3 16", dx: "Metabolic Acidosis (E87.2)", sev: "CC", action: "Add to A&P → CDI Q5 above", actionColor: "#d97706", done: false },
    { order: "Strict I&O + daily weights", dx: "Fluid management — medical necessity", sev: "—", action: "✓ Nursing documentation", actionColor: "#059669", done: true },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        {/* Orders — simplified */}
        <CernerSection title="Day 1 Orders — 04/16/2026 · 08:00 · 4W-412 Bed A">
          <div style={{ marginBottom: 7, display: "flex", gap: 8, alignItems: "center" }}>
            <AIPulse label="ROUNDING MODE" color="green" />
            <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Dr. Patel · Morning Rounds</span>
          </div>
          {/* Completed */}
          <div style={{ marginBottom: 8 }}>
            <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", padding: "3px 8px", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#065f46", marginBottom: 3 }}>
              ✓ COMPLETED OVERNIGHT
            </div>
            {completedOrders.map((item, i) => (
              <div key={i} style={{ padding: "3px 6px 3px 14px", fontSize: 9.5, borderBottom: "1px solid #f0f0f0", display: "flex", gap: 4, alignItems: "flex-start", fontFamily: "Tahoma", color: "#555" }}>
                <span style={{ color: "#059669", flexShrink: 0 }}>☑</span> {item}
              </div>
            ))}
          </div>
          {/* Pending */}
          <div>
            <div style={{ background: "#fffbeb", border: "1px solid #fcd34d", padding: "3px 8px", fontFamily: "Tahoma", fontSize: 9.5, fontWeight: 700, color: "#92400e", marginBottom: 3 }}>
              ⏳ ACTION NEEDED TODAY
            </div>
            {pendingOrders.map((item, i) => (
              <div key={i} style={{ padding: "3px 6px 3px 14px", fontSize: 9.5, borderBottom: "1px solid #f0f0f0", display: "flex", gap: 4, alignItems: "flex-start", fontFamily: "Tahoma", color: item.urgent ? "#7a2e0e" : "#333", fontWeight: item.urgent ? 600 : 400, background: item.urgent ? "#fff7ed" : "#fff" }}>
                <span style={{ color: item.urgent ? "#ea580c" : "#d97706", flexShrink: 0 }}>{item.urgent ? "⚠" : "○"}</span> {item.text}
              </div>
            ))}
          </div>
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

      {/* Clinical Correlation Engine — simplified 3-column */}
      <DocstribeOverlay title="Clinical Correlation Engine — Orders Mapped to Diagnoses">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
          <AIPulse label="CORRELATION ACTIVE" color="purple" />
          <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666" }}>Every active order is mapped to a clinical diagnosis in real time</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Tahoma", fontSize: 10, border: "1px solid #aab8c8" }}>
          <thead>
            <tr style={{ background: "linear-gradient(180deg,#e8eef5,#d4dce8)" }}>
              {["Active Order / Finding", "→", "Implied Diagnosis", "→", "Action Today"].map((h, i) => (
                <th key={i} style={{ padding: "3px 7px", textAlign: i === 1 || i === 3 ? "center" : "left", borderBottom: "1px solid #99aabb", borderRight: "1px solid #c8d4e0", color: i === 1 || i === 3 ? "#7c3aed" : "#003366", fontSize: i === 1 || i === 3 ? 14 : 9, fontWeight: 700, width: i === 1 || i === 3 ? 24 : "auto" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {correlations.map((row, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f4f7fb" }}>
                <td style={{ padding: "4px 7px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", fontSize: 9.5, color: "#333" }}>{row.order}</td>
                <td style={{ padding: "2px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", color: "#7c3aed", fontSize: 13 }}>→</td>
                <td style={{ padding: "4px 7px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", fontSize: 9.5 }}>
                  <span style={{ fontWeight: 600, color: "#003366" }}>{row.dx}</span>
                  {row.sev !== "—" && <span style={{ marginLeft: 5, background: row.sev === "MCC" ? "#fef2f2" : "#fff7ed", border: `1px solid ${row.sev === "MCC" ? "#fca5a5" : "#fed7aa"}`, color: row.sev === "MCC" ? "#cc0000" : "#cc6600", fontSize: 8, fontWeight: 700, padding: "0 4px" }}>{row.sev}</span>}
                </td>
                <td style={{ padding: "2px", borderBottom: "1px solid #dde4ec", borderRight: "1px solid #e8edf2", textAlign: "center", color: "#003366", fontSize: 13 }}>→</td>
                <td style={{ padding: "4px 7px", borderBottom: "1px solid #dde4ec", fontSize: 9.5, color: row.actionColor, fontWeight: row.done ? 400 : 600 }}>{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DocstribeOverlay>
    </div>
  );
}

// ─── STEP 5: Documentation Status Dashboard ──────────────────────────────────
function DRGDashboardContent({ globalAnswers }) {
  const ga = globalAnswers || {};
  const currentDRG = deriveDRG(ga);
  const targetDRG = deriveDRG({ q1: "R65.21", q2: "N17.9 AKI Stage", q3: "G93.41", q4: "UTI (N39.0)", q5: "E87.2 Metabolic Acidosis" });

  // Count documented diagnoses from answers
  const docCount = Object.keys(ga).length + 3; // baseline 3 (AKI, T2DM, CKD from H&P)
  const totalDx = 10;

  return (
    <div>
      {/* DRG status strip — reflects actual CDI answers */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div style={{ border: `2px solid ${currentDRG.border}`, padding: 10, background: currentDRG.bg }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: currentDRG.color, textTransform: "uppercase", marginBottom: 3 }}>CURRENT DRG — Based on Answers So Far</div>
          <div style={{ fontFamily: "Courier New", fontSize: 24, fontWeight: 700, color: currentDRG.color, lineHeight: 1 }}>DRG {currentDRG.drg}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: currentDRG.color, marginTop: 3 }}>{currentDRG.label} · wt {currentDRG.wt}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#444", marginTop: 4 }}>
            {Object.keys(ga).length === 0 ? "No CDI queries answered yet — go to Step 3 or Step 4" : `CDI Q${Object.keys(ga).join(", Q")} answered`}
          </div>
        </div>
        <div style={{ border: "2px solid #059669", padding: 10, background: "#ecfdf5" }}>
          <div style={{ fontFamily: "Tahoma", fontSize: 8.5, fontWeight: 700, color: "#065f46", textTransform: "uppercase", marginBottom: 3 }}>TARGET DRG — If All Gaps Closed</div>
          <div style={{ fontFamily: "Courier New", fontSize: 24, fontWeight: 700, color: "#059669", lineHeight: 1 }}>DRG {targetDRG.drg}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 10, color: "#047857", marginTop: 3 }}>{targetDRG.label} · wt {targetDRG.wt}</div>
          <div style={{ fontFamily: "Tahoma", fontSize: 9.5, color: "#065f46", marginTop: 4 }}>Answer all CDI queries in Steps 3 + 4 to reach this tier</div>
        </div>
      </div>

      {/* Documentation completeness */}
      <div style={{ background: "#f0f4fb", border: "1px solid #003366", padding: "6px 10px", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5 }}>
          <AIPulse label="DRG ENGINE LIVE" color="blue" />
          <span style={{ fontFamily: "Tahoma", fontSize: 10, fontWeight: 700, color: "#003366" }}>Documentation Completeness</span>
          <span style={{ fontFamily: "Tahoma", fontSize: 10, color: "#444", marginLeft: "auto" }}>{Math.min(docCount, totalDx)} of {totalDx} diagnoses fully documented</span>
        </div>
        <div style={{ height: 12, background: "#d0dce8", border: "1px solid #aab8c8" }}>
          <div style={{ height: "100%", width: `${Math.min(100, (docCount / totalDx) * 100)}%`, background: "linear-gradient(90deg,#003366,#2563eb)" }} />
        </div>
        <div style={{ fontFamily: "Tahoma", fontSize: 9, color: "#555", marginTop: 4 }}>
          <span style={{ color: "#059669", fontWeight: 700 }}>✓ Baseline (3):</span> AKI (N17.9) · T2DM (E11.65) · CKD (N18.3)
          {Object.keys(ga).length > 0 && <span style={{ color: "#059669", fontWeight: 700 }}> + CDI queries answered: Q{Object.keys(ga).join(", Q")}</span>}
          &nbsp;·&nbsp;
          <span style={{ color: "#cc0000", fontWeight: 700 }}>⚠ Gaps remain:</span> Answer CDI Q1–Q5 in Steps 3 and 4
        </div>
      </div>

      {/* All diagnoses — status table, no revenue column */}
      <DocstribeOverlay title="Documentation Status — All Active Diagnoses · CMS MS-DRG V43.1">
        <CernerTable
          headers={["ICD-10", "Diagnosis", "CC / MCC", "POA", "Documentation Status", "Action"]}
          rows={[
            ["R65.21", "Septic Shock", "MCC ⚠", "Y", ga.q1 ? "✅ CDI Q1 Answered" : "⚠ Missing — CDI Q1 (Step 3)", ga.q1 ? "Documented" : "Answer CDI Q1 in Step 3"],
            ["N17.9", "Acute Kidney Injury", "CC ✓", "Y", ga.q2 ? "✅ CDI Q2 Answered" : "✅ H&P baseline", "—"],
            ["G93.41", "Metabolic Encephalopathy", "MCC ⚠", "Y", ga.q3 ? "✅ CDI Q3 Answered" : "⚠ Missing — CDI Q3 (Step 3)", ga.q3 ? "Documented" : "Answer CDI Q3 in Step 3"],
            ["E87.2", "Metabolic Acidosis", "CC ⚠", "Y", ga.q5 ? "✅ CDI Q5 Answered" : "⚠ Missing — CDI Q5 (Step 4)", ga.q5 ? "Documented" : "Answer CDI Q5 in Step 4"],
            ["J18.9", "CAP / Pneumonia source", "CC", "Y", "✅ CT evidence — add to A&P", "Document in progress note"],
            ["N39.0", "UTI — sepsis source", "—", "Y", ga.q4 ? "✅ CDI Q4 Answered" : "⚠ Missing — CDI Q4 (Step 4)", ga.q4 ? "Documented" : "Answer CDI Q4 in Step 4"],
            ["B96.20", "E. coli ESBL+ (organism)", "—", "Y", ga.q4 ? "✅ CDI Q4 Answered" : "⚠ Missing — CDI Q4 (Step 4)", ga.q4 ? "Documented" : "Answer CDI Q4 in Step 4"],
            ["E11.65", "T2DM w/ hyperglycemia", "CC ✓", "Y", "✅ H&P", "—"],
            ["N18.3", "CKD Stage 3", "CC ✓", "Y", "✅ H&P", "—"],
            ["I25.10", "CAD native vessel", "CC ✓", "Y", "✅ H&P", "—"],
          ]}
        />
        <div style={{ marginTop: 8, fontFamily: "Tahoma", fontSize: 9.5, color: "#444", padding: "5px 6px", background: "#fffbeb", border: "1px solid #fcd34d" }}>
          <strong>Next step:</strong> {Object.keys(ga).length < 5 ? `Answer CDI queries in Steps 3 and 4 — ${5 - Object.keys(ga).length} of 5 queries still pending. The DRG above updates in real time as you answer.` : "All CDI queries answered — proceed to Discharge + Claim (Step 6) to file the claim."}
        </div>
      </DocstribeOverlay>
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

      {/* Final diagnoses table */}
      <CernerSection title="Final Diagnoses — Locked for Coding · 04/19/2026">
        <CernerTable
          headers={["ICD-10", "Diagnosis", "Seq.", "CC/MCC", "POA", "Source", "Denial Risk"]}
          rows={[
            ["R65.21", "Septic Shock", "Principal", "MCC", "Y", "CDI Query + A&P", "Low"],
            ["N17.9", "Acute Kidney Injury II", "Secondary", "CC", "Y", "H&P + CDI", "Low"],
            ["G93.41", "Metabolic Encephalopathy", "Secondary", "MCC", "Y", "CDI Query", "Low"],
            ["N39.0", "UTI — sepsis source", "Secondary", "—", "Y", "Culture + CDI", "Low"],
            ["B96.20", "E. coli ESBL+", "Secondary", "—", "Y", "Urine Cx", "Low"],
            ["E87.2", "Metabolic Acidosis", "Secondary", "CC", "Y", "VBG + CDI", "Low"],
            ["J18.9", "CAP (contributing source)", "Secondary", "CC", "Y", "CT + CDI", "Low"],
            ["E11.65", "T2DM w/ hyperglycemia", "Secondary", "CC", "Y", "H&P", "Low"],
            ["N18.3", "CKD Stage 3", "Secondary", "CC", "Y", "H&P", "Low"],
            ["I25.10", "CAD native vessel", "Secondary", "CC", "Y", "H&P", "Low"],
          ]}
        />
      </CernerSection>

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
                <strong>Patient:</strong> SHARMA, RAJESH · MRN 00847293 · Enc 2026-0415-1847<br />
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

      {/* UHS network — simplified, no dollar amounts */}
      <div style={{ background: "#e8eef5", border: "1px solid #a8b8cc", borderTop: "2px solid #003366", padding: 8, marginTop: 8 }}>
        <div style={{ fontFamily: "Tahoma", fontSize: 11, fontWeight: 700, color: "#003366", marginBottom: 4 }}>UHS NETWORK SCALE — CDI ADVISOR IMPACT</div>
        <div style={{ fontFamily: "Tahoma", fontSize: 10, lineHeight: 1.8, color: "#333" }}>
          Sepsis cases / year (UHS network): <strong>~2,400</strong><br />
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
        <span style={{ fontFamily: "Tahoma", fontSize: 9, color: "#666", marginLeft: "auto" }}>Patient: SHARMA, RAJESH [00847293] · Attending: Patel, Anil MD · 04/15/2026</span>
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
              <ContentRouter step={step} section={resolveSection()} globalAnswers={globalAnswers} setGlobalAnswers={setGlobalAnswers} />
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
            SHARMA, RAJESH [00847293]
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
