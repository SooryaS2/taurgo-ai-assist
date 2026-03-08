import { useState, useCallback, useRef } from "react";

/* ─── CONFIG ──────────────────────────────────────────────────────────────── */
// Add your key to .env as VITE_GEMINI_API_KEY (see .env.example)
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY ?? "";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
const SURVEYOR_PROMPT = `You are an expert RICS-qualified property surveyor. Analyze the provided image of a property defect. Output your analysis strictly in valid JSON format with the following exact keys: "Defect Category", "Severity Level" (1 - Monitor, 2 - Repair Needed, 3 - Urgent/Dangerous), "Observation", "Likely Cause", and "Recommended Action".`;

/* ─── MOCK DATA (Demo Mode) ───────────────────────────────────────────────── */
const MOCK_RESULT = {
  "Defect Category": "Damp & Water Ingress",
  "Severity Level": "2",
  "Observation":
    "Significant brown water-staining is visible across the upper section of the interior wall, consistent with penetrating damp or a leaking roof-wall junction. The affected area spans approximately 0.4 m² with active moisture visible at the perimeter edges.",
  "Likely Cause":
    "Defective lead flashing or failed repointing at the roof-wall junction immediately above this elevation. A secondary potential cause is a blocked or overflowing rainwater-goods system (guttering) directing water onto the masonry face.",
  "Recommended Action":
    "Engage a qualified roofing contractor to inspect the roof-wall junction flashing and all associated rainwater goods without delay. Internal surfaces should be treated with a damp-proof membrane once the root cause has been remediated and the substrate has fully dried (allow minimum 6 weeks). Commission a follow-up structural moisture survey if symptoms persist or worsen.",
};

/* ─── SEVERITY CONFIG ─────────────────────────────────────────────────────── */
const SEVERITY = {
  "1": {
    label: "1 — Monitor",
    chipText: "#94a3b8",
    dot: "#94a3b8",
    glow: "rgba(148,163,184,0.35)",
    bg: "rgba(100,116,139,0.14)",
    border: "rgba(100,116,139,0.25)",
    desc: "No immediate action required. Review at next scheduled inspection.",
  },
  "2": {
    label: "2 — Repair Needed",
    chipText: "#fbbf24",
    dot: "#fbbf24",
    glow: "rgba(251,191,36,0.4)",
    bg: "rgba(234,179,8,0.12)",
    border: "rgba(234,179,8,0.25)",
    desc: "Should be addressed within routine maintenance cycle.",
  },
  "3": {
    label: "3 — Urgent / Dangerous",
    chipText: "#f87171",
    dot: "#ef4444",
    glow: "rgba(239,68,68,0.5)",
    bg: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.28)",
    desc: "Immediate professional intervention required.",
  },
};

/* ─── ICON COMPONENTS ─────────────────────────────────────────────────────── */
const UploadCloud = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
  </svg>
);

const Spinner = ({ size = 18, className = "" }) => (
  <svg className={`animate-spin ${className}`} width={size} height={size} viewBox="0 0 24 24"
       fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white"
       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const TagIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const EyeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const CauseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

const WrenchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

const AlertIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 .49-3.51" />
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ScanTarget = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <circle cx="12" cy="12" r="3" />
    <line x1="12" y1="9" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="15" />
    <line x1="9" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="15" y2="12" />
  </svg>
);

/* ─── MAIN COMPONENT ──────────────────────────────────────────────────────── */
export default function TaurgoApp() {
  const [phase, setPhase]           = useState("idle");   // "idle" | "loading" | "results"
  const [imageFile, setImageFile]   = useState(null);
  const [imageB64, setImageB64]     = useState(null);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState(null);
  const [demoMode, setDemoMode]     = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef(null);

  /* ── file handling ── */
  const loadFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => setImageB64(reader.result);
    reader.readAsDataURL(file);
  }, []);

  const onDrop      = useCallback((e) => { e.preventDefault(); setIsDragging(false); loadFile(e.dataTransfer.files[0]); }, [loadFile]);
  const onDragOver  = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const onDragLeave = useCallback(() => setIsDragging(false), []);
  const onFileChange = useCallback((e) => loadFile(e.target.files[0]), [loadFile]);

  /* ── reset ── */
  const reset = () => {
    setPhase("idle");
    setImageFile(null);
    setImageB64(null);
    setResult(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  /* ── generate ── */
  const generate = async () => {
    if (!imageB64 && !demoMode) return;
    setPhase("loading");
    setError(null);

    /* DEMO MODE */
    if (demoMode) {
      await new Promise((r) => setTimeout(r, 2500));
      setResult(MOCK_RESULT);
      setPhase("results");
      return;
    }

    /* LIVE MODE */
    try {
      const base64data = imageB64.split(",")[1];
      const payload = {
        contents: [{ parts: [{ text: SURVEYOR_PROMPT }, { inline_data: { mime_type: imageFile.type, data: base64data } }] }],
        generationConfig: { temperature: 0.15 },
      };

      const res = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const apiMsg = errBody?.error?.message || res.statusText;
        if (res.status === 429) {
          const retryMatch = apiMsg.match(/retry in ([\d.]+)s/i);
          const retryHint = retryMatch ? ` Retry in ~${Math.ceil(parseFloat(retryMatch[1]))}s.` : "";
          throw new Error(`Quota exceeded — your free tier limit has been reached.${retryHint} Enable Demo Mode below to continue testing, or add billing at aistudio.google.com.`);
        }
        throw new Error(`API Error ${res.status}: ${apiMsg}`);
      }

      const data    = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const match   = rawText.match(/```json\s*([\s\S]*?)\s*```/) || rawText.match(/({[\s\S]*})/);
      const parsed  = JSON.parse(match ? match[1] : rawText.trim());
      setResult(parsed);
      setPhase("results");
    } catch (err) {
      setError(err.message || "An unexpected error occurred. Enable Demo Mode to preview the UI.");
      setPhase("idle");
    }
  };

  const sev = result ? SEVERITY[String(result["Severity Level"])] || SEVERITY["1"] : null;
  const canGenerate = !!(imageB64 || demoMode);

  const sections = result
    ? [
        { icon: <EyeIcon />,    label: "Observation",         key: "Observation",         accent: "#60a5fa", bg: "rgba(59,130,246,0.07)",  border: "rgba(59,130,246,0.14)"  },
        { icon: <CauseIcon />,  label: "Likely Cause",        key: "Likely Cause",        accent: "#c084fc", bg: "rgba(139,92,246,0.07)",  border: "rgba(139,92,246,0.14)"  },
        { icon: <WrenchIcon />, label: "Recommended Action",  key: "Recommended Action",  accent: "#34d399", bg: "rgba(16,185,129,0.07)", border: "rgba(16,185,129,0.14)" },
      ]
    : [];

  /* ═══════════════════════════════════════════ RENDER ═══════════════════════ */
  return (
    <div className="min-h-screen font-sans" style={{
      background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(30,58,138,0.35) 0%, transparent 70%), linear-gradient(160deg,#080d1c 0%,#0d1526 45%,#080c18 100%)",
    }}>

      {/* ════════ HEADER ════════ */}
      <header style={{
        position: "sticky", top: 0, zIndex: 60,
        background: "rgba(10,15,30,0.88)", backdropFilter: "blur(28px) saturate(1.8)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 28px", height: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              background: "linear-gradient(135deg,#3b82f6,#1d4ed8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 24px rgba(59,130,246,0.45),0 4px 12px rgba(0,0,0,0.4)",
            }}>
              <HomeIcon />
            </div>
            <div>
              <div style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 16, letterSpacing: "-0.025em" }}>Taurgo AI Assist</div>
              <div style={{ color: "rgba(100,116,139,0.9)", fontSize: 10, fontWeight: 600, letterSpacing: "0.11em", textTransform: "uppercase", marginTop: 2 }}>RICS Condition Report</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.22)", borderRadius: 99, padding: "5px 12px", color: "rgba(110,231,183,0.95)", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em" }}>
              BETA v1.0
            </span>
          </div>
        </div>
      </header>

      {/* ════════ MAIN ════════ */}
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "44px 28px 120px" }}>

        {/* ─── IDLE ─────────────────────── */}
        {phase === "idle" && (
          <div className="animate-[fadeInUp_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">

            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 22,
                background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)",
                borderRadius: 99, padding: "6px 16px",
                color: "rgba(147,197,253,0.9)", fontSize: 12, fontWeight: 600, letterSpacing: "0.07em",
              }}>
                <ScanTarget /> AI-Powered Visual Defect Analysis
              </div>
              <h1 style={{ fontSize: "clamp(30px,4.5vw,52px)", fontWeight: 900, color: "#f1f5f9", letterSpacing: "-0.035em", lineHeight: 1.1, marginBottom: 18 }}>
                Instant Property{" "}
                <span style={{
                  background: "linear-gradient(90deg,#60a5fa,#a78bfa,#60a5fa)",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  animation: "shimmer 3s linear infinite",
                }}>
                  Condition Reports
                </span>
              </h1>
              <p style={{ color: "rgba(100,116,139,0.85)", fontSize: 16, maxWidth: 500, margin: "0 auto", lineHeight: 1.65 }}>
                Upload a virtual tour snapshot and receive a structured, RICS-aligned defect assessment in seconds.
              </p>
            </div>

            {/* Drop Zone */}
            <div
              onClick={() => fileRef.current?.click()}
              onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
              style={{
                position: "relative", borderRadius: 28, minHeight: 380, cursor: "pointer",
                border: `2px dashed ${isDragging ? "rgba(96,165,250,0.9)" : imageB64 ? "rgba(59,130,246,0.55)" : "rgba(255,255,255,0.1)"}`,
                background: isDragging ? "rgba(59,130,246,0.07)" : imageB64 ? "rgba(59,130,246,0.04)" : "rgba(255,255,255,0.025)",
                backdropFilter: "blur(20px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                padding: "52px 40px", textAlign: "center", overflow: "hidden",
                boxShadow: "0 8px 60px rgba(0,0,0,0.35),inset 0 1px 0 rgba(255,255,255,0.04)",
                transition: "all 0.3s cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              <input ref={fileRef} type="file" accept="image/*" onChange={onFileChange} style={{ display: "none" }} />

              {!imageB64 && (
                <div style={{
                  position: "absolute", inset: 0, pointerEvents: "none",
                  backgroundImage: "linear-gradient(rgba(255,255,255,0.028) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.028) 1px,transparent 1px)",
                  backgroundSize: "44px 44px",
                }}/>
              )}

              {imageB64 ? (
                <div style={{ width: "100%", maxWidth: 560 }}>
                  <img src={imageB64} alt="Selected" style={{ width: "100%", maxHeight: 310, objectFit: "contain", borderRadius: 18, boxShadow: "0 12px 50px rgba(0,0,0,0.55),0 0 0 1px rgba(255,255,255,0.06)", display: "block" }} />
                  <p style={{ color: "rgba(100,116,139,0.75)", fontSize: 12.5, marginTop: 16, fontWeight: 500 }}>
                    Click to swap image · <span style={{ color: "rgba(147,197,253,0.7)" }}>{imageFile?.name}</span>
                  </p>
                </div>
              ) : (
                <div style={{ position: "relative", zIndex: 1 }}>
                  <div style={{
                    width: 90, height: 90, borderRadius: 22, margin: "0 auto 28px",
                    background: "rgba(59,130,246,0.09)", border: "1px solid rgba(59,130,246,0.18)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "rgba(96,165,250,0.75)", animation: "breathe 3s ease-in-out infinite",
                  }}>
                    <UploadCloud />
                  </div>
                  <h3 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 12 }}>
                    Upload Virtual Tour Snapshot
                  </h3>
                  <p style={{ color: "rgba(100,116,139,0.8)", fontSize: 14.5, lineHeight: 1.65, maxWidth: 400, margin: "0 auto 26px" }}>
                    Drag & drop your property image here, or click to browse. Supports PNG, JPG, WEBP, HEIC.
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div style={{ marginTop: 16, background: "rgba(239,68,68,0.09)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 14, padding: "13px 18px", color: "rgba(252,165,165,0.95)", fontSize: 13.5, display: "flex", alignItems: "flex-start", gap: 10, lineHeight: 1.6 }}>
                <div style={{ flexShrink: 0, marginTop: 1, color: "#f87171" }}><AlertIcon size={16} /></div>
                <span><strong>Error: </strong>{error}</span>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 32, gap: 12 }}>
              <button
                onClick={generate}
                disabled={!canGenerate}
                style={{
                  border: "none", borderRadius: 99, padding: "16px 52px", fontSize: 15.5, fontWeight: 700,
                  letterSpacing: "-0.01em", cursor: canGenerate ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", gap: 10,
                  background: canGenerate ? "linear-gradient(135deg,#3b82f6,#1d4ed8)" : "rgba(255,255,255,0.05)",
                  color: canGenerate ? "white" : "rgba(100,116,139,0.5)",
                  boxShadow: canGenerate ? "0 8px 28px rgba(59,130,246,0.38),0 2px 8px rgba(0,0,0,0.3)" : "none",
                  transition: "all 0.25s cubic-bezier(0.22,1,0.36,1)",
                }}
              >
                <ScanTarget /> Generate Condition Report
              </button>
              {!canGenerate && (
                <p style={{ color: "rgba(100,116,139,0.5)", fontSize: 12.5, fontWeight: 500 }}>
                  Upload an image or enable Demo Mode to continue
                </p>
              )}
            </div>

            {/* ─── SEVERITY LEGEND ─── */}
            <div style={{ marginTop: 52 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }}/>
                <span style={{ color: "rgba(100,116,139,0.6)", fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  Understanding Condition Scores
                </span>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }}/>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                {[
                  {
                    level: "1", label: "Monitor",
                    dot: "#94a3b8", bg: "rgba(100,116,139,0.07)", border: "rgba(100,116,139,0.15)", text: "#94a3b8",
                    desc: "The defect is minor and stable. No immediate action is required. Document it and review again at the next scheduled inspection to check whether it has worsened."
                  },
                  {
                    level: "2", label: "Repair Needed",
                    dot: "#fbbf24", bg: "rgba(234,179,8,0.07)", border: "rgba(234,179,8,0.18)", text: "#fbbf24",
                    desc: "The defect is present and will worsen if ignored. Plan a repair within your normal maintenance cycle. Left unattended it could develop into a more serious and costly issue."
                  },
                  {
                    level: "3", label: "Urgent / Dangerous",
                    dot: "#ef4444", bg: "rgba(239,68,68,0.07)", border: "rgba(239,68,68,0.18)", text: "#f87171",
                    desc: "The defect poses an immediate risk to the structure, occupants, or both. Engage a qualified professional without delay. Do not defer this repair."
                  }
                ].map(s => (
                  <div key={s.level} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 18, padding: "20px 22px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.dot, flexShrink: 0, boxShadow: `0 0 8px ${s.dot}` }}/>
                      <span style={{ color: s.text, fontWeight: 800, fontSize: 13, letterSpacing: "-0.01em" }}>
                        Score {s.level} — {s.label}
                      </span>
                    </div>
                    <p style={{ color: "rgba(148,163,184,0.75)", fontSize: 13, lineHeight: 1.7, margin: 0 }}>{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── LOADING ─────────────────────── */}
        {phase === "loading" && (
          <div style={{ textAlign: "center", animation: "fadeIn 0.4s ease both" }}>
            <div style={{ marginBottom: 36 }}>
              <h2 style={{ color: "#f1f5f9", fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 10 }}>Analyzing Visual Data</h2>
              <p style={{ color: "rgba(100,116,139,0.8)", fontSize: 14.5 }}>Analyzing visual data and cross-referencing RICS standards...</p>
            </div>

            <div style={{
              position: "relative", display: "inline-block", borderRadius: 22,
              overflow: "hidden", maxWidth: 580, width: "100%",
              animation: "pulseGlow 2s ease-in-out infinite",
              border: "2px solid rgba(59,130,246,0.6)",
            }}>
              {imageB64 ? (
                <img src={imageB64} alt="Analyzing" style={{ width: "100%", maxHeight: 420, objectFit: "cover", display: "block", filter: "brightness(0.75) saturate(0.8)" }} />
              ) : (
                <div style={{ width: "100%", height: 280, background: "linear-gradient(135deg,#1e293b,#0f172a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ color: "rgba(59,130,246,0.4)" }}><ScanTarget /></div>
                </div>
              )}

              {/* Grid overlay */}
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none",
                backgroundImage: "linear-gradient(rgba(59,130,246,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.07) 1px,transparent 1px)",
                backgroundSize: "28px 28px",
              }}/>

              {/* Scan line */}
              <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
                <div style={{
                  position: "absolute", left: 0, right: 0, height: 3,
                  background: "linear-gradient(90deg,transparent,rgba(59,130,246,0.7) 25%,rgba(147,197,253,1) 50%,rgba(59,130,246,0.7) 75%,transparent)",
                  boxShadow: "0 0 18px rgba(59,130,246,0.9),0 0 40px rgba(147,197,253,0.5)",
                  animation: "scanLine 2.2s cubic-bezier(0.45,0,0.55,1) infinite",
                }}/>
              </div>

              {/* Corners */}
              {[
                { top: "14px", left: "14px", borderWidth: "2px 0 0 2px" },
                { top: "14px", right: "14px", borderWidth: "2px 2px 0 0" },
                { bottom: "14px", left: "14px", borderWidth: "0 0 2px 2px" },
                { bottom: "14px", right: "14px", borderWidth: "0 2px 2px 0" },
              ].map((s, i) => (
                <div key={i} style={{ position: "absolute", width: 22, height: 22, borderStyle: "solid", borderColor: "rgba(96,165,250,0.95)", ...s }}/>
              ))}

              {/* Pill */}
              <div style={{
                position: "absolute", bottom: 18, left: "50%", transform: "translateX(-50%)",
                background: "rgba(8,12,24,0.88)", backdropFilter: "blur(16px)",
                border: "1px solid rgba(59,130,246,0.3)", borderRadius: 99,
                padding: "9px 22px", display: "flex", alignItems: "center", gap: 11, whiteSpace: "nowrap",
              }}>
                <Spinner size={15} />
                <span style={{ color: "rgba(147,197,253,0.95)", fontSize: 12.5, fontWeight: 600, letterSpacing: "0.04em" }}>
                  Inspecting image…
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ─── RESULTS ─────────────────────── */}
        {phase === "results" && result && sev && (
          <div style={{ animation: "fadeInUp 0.5s cubic-bezier(0.22,1,0.36,1) both" }}>

            {/* Header row */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
              <div>
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 12,
                  background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)",
                  borderRadius: 99, padding: "5px 14px", color: "rgba(110,231,183,0.9)", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em",
                }}>
                  <CheckIcon /> Analysis Complete
                </div>
                <h2 style={{ color: "#f1f5f9", fontSize: 30, fontWeight: 900, letterSpacing: "-0.035em", marginBottom: 6 }}>Condition Report</h2>
                <p style={{ color: "rgba(100,116,139,0.75)", fontSize: 13, fontWeight: 500 }}>
                  AI-generated · RICS-aligned · {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
              <button
                onClick={reset}
                style={{
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 99, padding: "11px 22px", color: "rgba(148,163,184,0.9)",
                  fontSize: 13.5, fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 9, transition: "all 0.2s",
                }}
              >
                <RefreshIcon /> New Analysis
              </button>
            </div>

            {/* Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(280px,380px) 1fr", gap: 20, alignItems: "start" }}>

              {/* Left: image + meta */}
              <div>
                <div style={{ background: "rgba(255,255,255,0.045)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.085)", borderRadius: 22, overflow: "hidden", boxShadow: "0 12px 48px rgba(0,0,0,0.45)" }}>
                  {imageB64 ? (
                    <img src={imageB64} alt="Inspected" style={{ width: "100%", height: 240, objectFit: "cover", display: "block" }} />
                  ) : (
                    <div style={{ height: 200, background: "linear-gradient(135deg,#1e293b,#0f172a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ color: "rgba(100,116,139,0.4)", fontSize: 13 }}>Demo Mode</span>
                    </div>
                  )}
                  <div style={{ padding: 22 }}>
                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 16,
                      background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.22)",
                      borderRadius: 99, padding: "5px 14px", color: "rgba(147,197,253,0.95)", fontSize: 12, fontWeight: 700,
                    }}>
                      <TagIcon /> {result["Defect Category"]}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, background: sev.bg, border: `1px solid ${sev.border}`, borderRadius: 14, padding: "12px 16px" }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: sev.dot, boxShadow: `0 0 10px ${sev.glow}`, flexShrink: 0 }}/>
                      <div>
                        <div style={{ color: sev.chipText, fontWeight: 800, fontSize: 13.5 }}>Severity: {sev.label}</div>
                        <div style={{ color: "rgba(100,116,139,0.75)", fontSize: 11.5, marginTop: 3 }}>{sev.desc}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: detail cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {sections.map((s, i) => (
                  <div key={s.key} style={{
                    background: "rgba(255,255,255,0.045)", backdropFilter: "blur(24px)",
                    border: "1px solid rgba(255,255,255,0.085)", borderRadius: 18,
                    padding: "22px 24px", boxShadow: "0 6px 32px rgba(0,0,0,0.3)",
                    animationDelay: `${i * 0.1 + 0.1}s`,
                    animation: "fadeInUp 0.5s cubic-bezier(0.22,1,0.36,1) both",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: s.bg, border: `1px solid ${s.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: s.accent, flexShrink: 0 }}>
                        {s.icon}
                      </div>
                      <span style={{ color: s.accent, fontWeight: 800, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>{s.label}</span>
                    </div>
                    <p style={{ color: "rgba(226,232,240,0.88)", fontSize: 14, lineHeight: 1.75, margin: 0 }}>{result[s.key]}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{
              marginTop: 24, background: "rgba(255,255,255,0.018)", border: "1px solid rgba(255,255,255,0.055)",
              borderRadius: 14, padding: "14px 20px", display: "flex", alignItems: "flex-start", gap: 11,
              color: "rgba(71,85,105,0.9)", fontSize: 12.5, lineHeight: 1.65,
            }}>
              <div style={{ flexShrink: 0, marginTop: 1, color: "rgba(100,116,139,0.6)" }}><AlertIcon size={14} /></div>
              <span>
                <strong style={{ color: "rgba(100,116,139,0.8)", fontWeight: 700 }}>AI Disclaimer: </strong>
                This report is AI-generated for informational guidance only and does not constitute professional surveying advice. All findings must be independently verified by a qualified RICS-accredited surveyor before any remedial works are commissioned.
              </span>
            </div>
          </div>
        )}
      </main>

      {/* ════════ DEMO MODE TOGGLE (Fixed) ════════ */}
      <div
        onClick={() => setDemoMode((p) => !p)}
        style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 100,
          background: "rgba(8,12,24,0.92)", backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.08)", borderRadius: 99,
          padding: "10px 18px", display: "flex", alignItems: "center", gap: 12,
          boxShadow: "0 8px 40px rgba(0,0,0,0.5)", cursor: "pointer", userSelect: "none",
        }}
      >
        <span style={{ color: "rgba(71,85,105,0.9)", fontSize: 11.5, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase" }}>
          Demo Mode
        </span>
        <div style={{
          width: 46, height: 26, borderRadius: 99, position: "relative", flexShrink: 0,
          background: demoMode ? "linear-gradient(135deg,#3b82f6,#1d4ed8)" : "rgba(30,41,59,1)",
          border: `1px solid ${demoMode ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
          boxShadow: demoMode ? "0 0 14px rgba(59,130,246,0.45)" : "none",
          transition: "all 0.3s cubic-bezier(0.22,1,0.36,1)",
        }}>
          <div style={{
            position: "absolute", top: "50%", transform: "translateY(-50%)",
            left: demoMode ? "calc(100% - 22px)" : 3,
            width: 19, height: 19, background: "white", borderRadius: "50%",
            boxShadow: "0 1px 5px rgba(0,0,0,0.35)",
            transition: "left 0.3s cubic-bezier(0.22,1,0.36,1)",
          }}/>
        </div>
        <span style={{
          width: 28, fontSize: 11, fontWeight: 700, letterSpacing: "0.05em",
          color: demoMode ? "rgba(96,165,250,0.95)" : "rgba(71,85,105,0.5)",
          display: "flex", alignItems: "center", gap: 4, transition: "color 0.2s",
        }}>
          {demoMode ? <><CheckIcon /> ON</> : "OFF"}
        </span>
      </div>

      <style>{`
        @keyframes fadeInUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
        @keyframes shimmer  { 0% { background-position:200% center; } 100% { background-position:-200% center; } }
        @keyframes breathe  { 0%,100% { opacity:0.6; transform:scale(1); } 50% { opacity:1; transform:scale(1.04); } }
        @keyframes scanLine { 0% { top:-2px; opacity:0; } 5% { opacity:1; } 95% { opacity:1; } 100% { top:calc(100% + 2px); opacity:0; } }
        @keyframes pulseGlow {
          0%,100% { box-shadow:0 0 25px rgba(59,130,246,0.45),0 0 60px rgba(59,130,246,0.15),0 0 0 2px rgba(59,130,246,0.5); }
          50%      { box-shadow:0 0 50px rgba(59,130,246,0.75),0 0 100px rgba(59,130,246,0.3),0 0 0 2px rgba(59,130,246,0.7); }
        }
      `}</style>
    </div>
  );
}
