import { useState } from "react";

// Live SMART-on-FHIR view that replaces the scripted CDI Advisor tab.
// Renders the SMART Health IT launcher inside an iframe; after the user
// picks a patient and clicks Launch, the iframe redirects through OAuth
// and lands on <BACKEND_URL>/smart/app with real FHIR data.

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";
const SMART_LAUNCHER = "https://launch.smarthealthit.org";

function buildLauncherUrl(backendUrl) {
  const launchUrl = `${backendUrl.replace(/\/$/, "")}/smart/launch`;
  return `${SMART_LAUNCHER}/?launch_url=${encodeURIComponent(launchUrl)}&fhir_version=r4`;
}

export default function SmartFhirLive() {
  const [launched, setLaunched] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  if (!BACKEND_URL) {
    return (
      <div style={chromeStyle}>
        <Header />
        <div style={{ padding: 24, fontSize: 12, color: "#cc0000", fontFamily: "Tahoma, sans-serif" }}>
          <strong>Configuration missing.</strong> Set <code>VITE_BACKEND_URL</code> in
          {" "}<code>powerchart-react-app/.env.local</code> to your ngrok HTTPS URL
          (e.g. <code>https://abc123.ngrok-free.app</code>), then restart <code>npm run dev</code>.
        </div>
      </div>
    );
  }

  const launcherUrl = buildLauncherUrl(BACKEND_URL);

  return (
    <div style={chromeStyle}>
      <Header backendUrl={BACKEND_URL} />

      {!launched ? (
        <LaunchPanel onLaunch={() => setLaunched(true)} backendUrl={BACKEND_URL} />
      ) : (
        <>
          <Toolbar
            backendUrl={BACKEND_URL}
            onReset={() => { setIframeKey(k => k + 1); }}
            onClose={() => setLaunched(false)}
          />
          <iframe
            key={iframeKey}
            title="Docstribe SMART-on-FHIR"
            src={launcherUrl}
            style={{
              flex: 1,
              width: "100%",
              border: "1px solid #999",
              background: "#fff",
            }}
            allow="clipboard-read; clipboard-write"
          />
        </>
      )}
    </div>
  );
}

function Header({ backendUrl }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, #1a3f6b, #0d2240)",
      padding: "6px 12px",
      display: "flex", alignItems: "center", gap: 12,
      borderBottom: "2px solid #4a90d9",
      flexShrink: 0,
    }}>
      <span style={{
        color: "#fff", fontSize: 12, fontWeight: 700, fontFamily: "Tahoma, sans-serif",
        letterSpacing: 0.3,
      }}>Docstribe AI · SMART-on-FHIR (Live)</span>
      <span style={{
        color: "#a8d4ff", fontSize: 10, fontFamily: "Tahoma, sans-serif",
        background: "rgba(74,144,217,0.2)", border: "1px solid rgba(74,144,217,0.4)",
        padding: "1px 6px", borderRadius: 2,
      }}>MPages Embed</span>
      <div style={{ flex: 1 }} />
      {backendUrl && (
        <span style={{ color: "#7fb3e0", fontSize: 9, fontFamily: "Tahoma, sans-serif" }}>
          backend: {backendUrl.replace(/^https?:\/\//, "").slice(0, 38)}
        </span>
      )}
    </div>
  );
}

function LaunchPanel({ onLaunch, backendUrl }) {
  const ngrokHost = backendUrl.replace(/^https?:\/\//, "").split("/")[0];
  return (
    <div style={{ padding: 24, fontFamily: "Tahoma, sans-serif", overflow: "auto" }}>
      <div style={{
        background: "#fff", border: "1px solid #b0c4d8",
        borderTop: "3px solid #4a90d9",
        padding: 20, maxWidth: 720,
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#1a3f6b", marginBottom: 8 }}>
          Launch Docstribe via SMART-on-FHIR
        </div>
        <div style={{ fontSize: 11, color: "#444", lineHeight: 1.6, marginBottom: 16 }}>
          In production this button is rendered by Cerner PowerChart's MPages and uses the
          live EHR's launch context. For testing, we route through the public SMART Health IT
          sandbox so you can pick a synthetic patient at demo time.
        </div>

        <ol style={{ fontSize: 11, color: "#333", lineHeight: 1.8, paddingLeft: 18, marginBottom: 16 }}>
          <li>Click <strong>Launch</strong> below — the SMART Health IT launcher opens inline.</li>
          <li>Choose <em>Provider EHR Launch</em>, pick a Patient and Encounter, click <strong>Launch App</strong>.</li>
          <li>You'll be redirected through OAuth to <code>{ngrokHost}/smart/app</code> with live FHIR data.</li>
        </ol>

        <div style={{
          fontSize: 10, color: "#666", background: "#fff8dc", border: "1px solid #d4a017",
          padding: "6px 10px", marginBottom: 16,
        }}>
          <strong>First-time ngrok users:</strong> open <a href={backendUrl} target="_blank" rel="noreferrer" style={{ color: "#1a3f6b" }}>{ngrokHost}</a> in
          a new tab and click "Visit Site" once to bypass the browser warning. Otherwise the iframe will show that warning page instead of the launcher.
        </div>

        <button onClick={onLaunch} style={launchButtonStyle}>
          ▶ Launch Docstribe SMART App
        </button>
      </div>
    </div>
  );
}

function Toolbar({ backendUrl, onReset, onClose }) {
  return (
    <div style={{
      background: "linear-gradient(180deg, #f0f0f0, #d8d8d8)",
      borderBottom: "1px solid #999",
      padding: "4px 10px", display: "flex", alignItems: "center", gap: 8,
      flexShrink: 0,
    }}>
      <button onClick={onReset} style={toolbarButtonStyle} title="Reload the launcher (pick a new patient)">
        ↻ Reload Launcher
      </button>
      <button
        onClick={() => window.open(`${backendUrl}/smart/app`, "_blank")}
        style={toolbarButtonStyle}
        title="Open the SMART app in a new tab"
      >
        ⧉ Open in New Tab
      </button>
      <div style={{ flex: 1 }} />
      <button onClick={onClose} style={{ ...toolbarButtonStyle, color: "#cc0000" }}>
        ✕ Close
      </button>
    </div>
  );
}

const chromeStyle = {
  display: "flex", flexDirection: "column",
  minHeight: "calc(100vh - 220px)",
  background: "#e8edf2",
  margin: -8,
};

const launchButtonStyle = {
  padding: "8px 18px",
  background: "linear-gradient(180deg, #4a90d9, #2c6fb8)",
  color: "#fff", border: "1px solid #1a3f6b",
  fontSize: 12, fontWeight: 700, fontFamily: "Tahoma, sans-serif",
  cursor: "pointer", borderRadius: 2,
  boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
};

const toolbarButtonStyle = {
  padding: "2px 10px",
  background: "linear-gradient(180deg, #fff, #e0e0e0)",
  border: "1px solid #888", borderRadius: 2,
  fontSize: 10, fontFamily: "Tahoma, sans-serif",
  cursor: "pointer", color: "#222",
};
