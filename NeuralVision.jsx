import { useState, useEffect, useRef, useCallback } from "react";

// ─── Constants ───────────────────────────────────────────────
const API = "http://localhost:5000/api";

const PALETTE = [
  "#00ffcc","#00b8ff","#ff4fd8","#ffe040","#ff4433",
  "#a78bfa","#2ecc71","#ff7043","#26c6da","#ffab40",
];

const EMOJI_MAP = {
  person:"🧑",bicycle:"🚲",car:"🚗",motorcycle:"🏍",airplane:"✈",
  bus:"🚌",train:"🚆",truck:"🚛",boat:"⛵","traffic light":"🚦",
  "fire hydrant":"🔴","stop sign":"🛑",bench:"🪑",bird:"🐦",
  cat:"🐱",dog:"🐶",horse:"🐴",sheep:"🐑",cow:"🐄",elephant:"🐘",
  bear:"🐻",zebra:"🦓",giraffe:"🦒",backpack:"🎒",umbrella:"☂",
  handbag:"👜",tie:"👔",suitcase:"🧳","sports ball":"⚽",
  kite:"🪁",skateboard:"🛹",bottle:"🍾","wine glass":"🍷",
  cup:"☕",fork:"🍴",knife:"🔪",spoon:"🥄",bowl:"🥣",
  banana:"🍌",apple:"🍎",sandwich:"🥪",orange:"🍊",pizza:"🍕",
  donut:"🍩",cake:"🎂",chair:"🪑",couch:"🛋",laptop:"💻",
  mouse:"🖱","cell phone":"📱",book:"📚",clock:"🕐",
  scissors:"✂","teddy bear":"🧸",tv:"📺",refrigerator:"🧊",
};

const classColorMap = {};
let colorIdx = 0;
const getColor = (cls) => {
  if (!classColorMap[cls]) classColorMap[cls] = PALETTE[colorIdx++ % PALETTE.length];
  return classColorMap[cls];
};
const getEmoji = (cls) => EMOJI_MAP[cls?.toLowerCase()] ?? "◈";
const formatUptime = (s) => s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s/60)}m ${s%60}s` : `${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}m`;

// ─── Inline Styles (no Tailwind needed) ──────────────────────
const css = {
  app: {
    width:"100vw", height:"100vh", background:"#030810",
    display:"grid",
    gridTemplateRows:"58px 1fr 42px",
    gridTemplateColumns:"290px 1fr 290px",
    gridTemplateAreas:`"hdr hdr hdr" "lft feed rgt" "ftr ftr ftr"`,
    fontFamily:"'Rajdhani', sans-serif",
    color:"#c8e6d4", overflow:"hidden", position:"relative",
  },
};

// ─── Starfield Canvas ─────────────────────────────────────────
function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    let raf;
    const stars = [];
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 100; i++) stars.push({
      x: Math.random()*c.width, y: Math.random()*c.height,
      r: Math.random()*1.1+0.2, a: Math.random(),
      da: (Math.random()-.5)*.007,
      vx: (Math.random()-.5)*.12, vy: (Math.random()-.5)*.12,
    });
    const draw = () => {
      ctx.fillStyle = "#030810"; ctx.fillRect(0,0,c.width,c.height);
      stars.forEach(s => {
        s.x = (s.x+s.vx+c.width)%c.width;
        s.y = (s.y+s.vy+c.height)%c.height;
        s.a = Math.max(.05, Math.min(.75, s.a+s.da));
        if (s.a<=.05||s.a>=.75) s.da*=-1;
        ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle = `rgba(0,255,200,${s.a*.38})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none" }} />;
}

// ─── Header ───────────────────────────────────────────────────
function Header({ fps, objCount, total, status, model, onModelChange }) {
  const statusColor = status==="ONLINE" ? "#00ffcc" : status==="LOADING" ? "#ffe040" : "#4b5563";
  return (
    <header style={{
      gridArea:"hdr", display:"flex", alignItems:"center",
      justifyContent:"space-between", padding:"0 24px",
      borderBottom:"1px solid rgba(0,255,200,0.1)",
      background:"rgba(3,8,16,0.9)", backdropFilter:"blur(20px)",
      position:"relative", zIndex:10,
    }}>
      {/* Logo */}
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <div style={{
          width:30, height:30, border:"1.5px solid #00ffcc",
          transform:"rotate(45deg)", display:"flex",
          alignItems:"center", justifyContent:"center",
          boxShadow:"0 0 18px rgba(0,255,200,0.35)",
          animation:"logoPulse 3s ease-in-out infinite",
        }}>
          <div style={{ width:9, height:9, background:"#00ffcc", boxShadow:"0 0 10px #00ffcc" }} />
        </div>
        <div>
          <div style={{ fontSize:"1.2rem", fontWeight:700, letterSpacing:".18em", color:"#fff" }}>
            NEURAL<span style={{ color:"#00ffcc" }}>VISION</span>
          </div>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".55rem", color:"rgba(200,230,212,.4)", letterSpacing:".12em" }}>
            REACT EDITION · YOLOv8
          </div>
        </div>
      </div>

      {/* Center stats + model pills */}
      <div style={{ display:"flex", alignItems:"center", gap:24 }}>
        {[["FPS", fps||"—"], ["OBJECTS", objCount], ["TOTAL", total]].map(([l,v]) => (
          <div key={l} style={{ textAlign:"center" }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".95rem", fontWeight:700, color:"#00b8ff" }}>{v}</div>
            <div style={{ fontSize:".52rem", letterSpacing:".12em", color:"rgba(200,230,212,.4)", textTransform:"uppercase" }}>{l}</div>
          </div>
        ))}
        <div style={{ width:1, height:28, background:"rgba(0,255,200,0.12)" }} />
        <div style={{ display:"flex", gap:6 }}>
          {["nano","small","medium"].map(m => (
            <button key={m} onClick={() => onModelChange(m)}
              style={{
                padding:"4px 11px",
                border:`1px solid ${model===m ? "#00ffcc" : "rgba(0,255,200,0.14)"}`,
                background: model===m ? "rgba(0,255,200,0.08)" : "transparent",
                color: model===m ? "#00ffcc" : "rgba(200,230,212,.4)",
                fontFamily:"'JetBrains Mono',monospace", fontSize:".58rem",
                letterSpacing:".1em", cursor:"pointer",
                clipPath:"polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%)",
                boxShadow: model===m ? "0 0 14px rgba(0,255,200,0.2)" : "none",
                transition:"all .2s",
              }}>
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{
          width:10, height:10, borderRadius:"50%",
          background: statusColor,
          boxShadow: status==="ONLINE" ? `0 0 12px ${statusColor}` : "none",
          animation: status!=="OFFLINE" ? "ledBlink 1.8s infinite" : "none",
        }} />
        <span style={{
          fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem",
          letterSpacing:".14em", color: statusColor,
        }}>{status}</span>
      </div>
    </header>
  );
}

// ─── Detection Card ───────────────────────────────────────────
function DetectionCard({ det, index }) {
  const color = getColor(det.class);
  const conf = Math.round(det.confidence * 100);
  return (
    <div style={{
      background:"rgba(0,255,200,0.025)",
      border:`1px solid rgba(0,255,200,0.1)`,
      borderLeft:`3px solid ${color}`,
      padding:"10px 12px",
      display:"grid", gridTemplateColumns:"26px 1fr auto",
      gap:8, alignItems:"center",
      animation:"cardIn .18s ease",
      animationDelay:`${index*0.03}s`,
      animationFillMode:"both",
    }}>
      <span style={{ fontSize:"1.05rem" }}>{getEmoji(det.class)}</span>
      <div>
        <div style={{ fontSize:".88rem", fontWeight:600, textTransform:"capitalize", letterSpacing:".03em" }}>
          {det.class}
        </div>
        <div style={{ fontSize:".6rem", color:"rgba(200,230,212,.4)", marginTop:2, fontFamily:"'JetBrains Mono',monospace" }}>
          {conf>=75?"●●●":conf>=50?"●●○":"●○○"} CONF
        </div>
        <div style={{ marginTop:5, height:2, background:"rgba(0,255,200,0.1)", borderRadius:1, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${conf}%`, background:color, borderRadius:1, transition:"width .3s" }} />
        </div>
      </div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".82rem", fontWeight:700, color }}>{conf}%</div>
    </div>
  );
}

// ─── Left Panel ───────────────────────────────────────────────
function LeftPanel({ detections }) {
  return (
    <aside style={{
      gridArea:"lft",
      background:"rgba(3,8,16,0.92)", borderRight:"1px solid rgba(0,255,200,0.1)",
      backdropFilter:"blur(20px)", display:"flex", flexDirection:"column",
      overflow:"hidden", position:"relative", zIndex:5,
    }}>
      <div style={{
        padding:"13px 18px", borderBottom:"1px solid rgba(0,255,200,0.1)",
        display:"flex", justifyContent:"space-between", alignItems:"center",
      }}>
        <span style={{ fontSize:".62rem", letterSpacing:".16em", color:"rgba(200,230,212,.4)", textTransform:"uppercase" }}>
          Live Detections
        </span>
        <span style={{
          fontFamily:"'JetBrains Mono',monospace", fontSize:".72rem", color:"#00ffcc",
          background:"rgba(0,255,200,0.08)", border:"1px solid rgba(0,255,200,0.2)",
          padding:"2px 8px", minWidth:28, textAlign:"center",
        }}>{detections.length}</span>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:10, display:"flex", flexDirection:"column", gap:6 }}>
        {detections.length === 0 ? (
          <div style={{
            flex:1, display:"flex", flexDirection:"column",
            alignItems:"center", justifyContent:"center",
            gap:12, color:"rgba(200,230,212,.3)", textAlign:"center", padding:20,
          }}>
            <div style={{ fontSize:"2.6rem", opacity:.25 }}>◎</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem", lineHeight:1.8, letterSpacing:".06em" }}>
              AWAITING SIGNAL<br/>Start detection to begin
            </div>
          </div>
        ) : (
          detections
            .slice().sort((a,b) => b.confidence - a.confidence)
            .map((d, i) => <DetectionCard key={`${d.class}-${i}`} det={d} index={i} />)
        )}
      </div>
    </aside>
  );
}

// ─── Main Feed ────────────────────────────────────────────────
function Feed({ running, loading, loadMsg, onStart, fps, mode }) {
  return (
    <main style={{
      gridArea:"feed", position:"relative",
      background:"#000", overflow:"hidden",
      display:"flex", alignItems:"center", justifyContent:"center",
    }}>
      {/* Corner brackets */}
      {[
        { top:16, left:16, borderTop:"2px solid #00ffcc", borderLeft:"2px solid #00ffcc" },
        { top:16, right:16, borderTop:"2px solid #00ffcc", borderRight:"2px solid #00ffcc" },
        { bottom:16, left:16, borderBottom:"2px solid #00ffcc", borderLeft:"2px solid #00ffcc" },
        { bottom:16, right:16, borderBottom:"2px solid #00ffcc", borderRight:"2px solid #00ffcc" },
      ].map((s, i) => (
        <div key={i} style={{ position:"absolute", width:40, height:40, zIndex:8, opacity:.7, ...s }} />
      ))}

      {/* Scan sweep */}
      {running && (
        <div style={{
          position:"absolute", left:0, right:0, height:2, zIndex:7,
          background:"linear-gradient(90deg,transparent,rgba(0,255,200,0.5),transparent)",
          animation:"scanSweep 3s linear infinite",
        }} />
      )}

      {/* FPS badge */}
      {running && (
        <div style={{
          position:"absolute", top:64, left:"50%", transform:"translateX(-50%)",
          zIndex:9, background:"rgba(0,0,0,0.72)",
          border:"1px solid rgba(0,255,200,0.18)", padding:"4px 16px",
          fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem", color:"#00ffcc",
          letterSpacing:".12em", backdropFilter:"blur(8px)",
        }}>◈ {fps||0} FPS — {mode}</div>
      )}

      {/* Video elements injected by detection engine */}
      <video id="nv-video" autoPlay muted playsInline
        style={{ display:running&&mode==="TF.js"?"block":"none", width:"100%", height:"100%", objectFit:"cover", transform:"scaleX(-1)" }} />
      <canvas id="nv-canvas"
        style={{ display:running&&mode==="TF.js"?"block":"none", position:"absolute", inset:0, width:"100%", height:"100%", transform:"scaleX(-1)", pointerEvents:"none" }} />
      <img id="nv-stream" alt="stream"
        style={{ display:running&&mode==="YOLOv8"?"block":"none", width:"100%", height:"100%", objectFit:"cover" }} />

      {/* Idle screen */}
      {!running && !loading && (
        <div style={{
          position:"absolute", inset:0, zIndex:10,
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
          gap:32, background:"radial-gradient(ellipse at center,rgba(0,255,200,0.04) 0%,transparent 70%)",
        }}>
          <div style={{
            width:110, height:110, borderRadius:"50%",
            border:"1px solid rgba(0,255,200,.35)",
            display:"flex", alignItems:"center", justifyContent:"center",
            position:"relative", animation:"ringRotate 8s linear infinite",
          }}>
            <span style={{ fontSize:"2.2rem", animation:"ringRotate 8s linear infinite reverse" }}>⬡</span>
          </div>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:"2rem", fontWeight:700, letterSpacing:".14em", textTransform:"uppercase" }}>
              Neural Vision
            </div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem", color:"rgba(200,230,212,.4)", marginTop:6, letterSpacing:".1em" }}>
              YOLOv8 · COCO-SSD · 80 CLASSES
            </div>
          </div>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".66rem", color:"rgba(200,230,212,.35)", textAlign:"center", maxWidth:320, lineHeight:1.9, letterSpacing:".06em" }}>
            Auto-detects Python backend.<br/>Falls back to TF.js in browser.
          </div>
          <button onClick={onStart} style={{
            position:"relative", background:"transparent",
            border:"1.5px solid #00ffcc", color:"#00ffcc",
            padding:"13px 44px", fontFamily:"'Rajdhani',sans-serif",
            fontSize:"1rem", fontWeight:700, letterSpacing:".18em",
            textTransform:"uppercase", cursor:"pointer",
            clipPath:"polygon(12px 0%,100% 0%,calc(100% - 12px) 100%,0% 100%)",
            transition:"all .25s", overflow:"hidden",
          }}
            onMouseEnter={e => { e.target.style.background="#00ffcc"; e.target.style.color="#000"; e.target.style.boxShadow="0 0 24px rgba(0,255,200,0.4)"; }}
            onMouseLeave={e => { e.target.style.background="transparent"; e.target.style.color="#00ffcc"; e.target.style.boxShadow="none"; }}>
            ⬡ Initialize System
          </button>
        </div>
      )}

      {/* Loading overlay */}
      {loading && (
        <div style={{
          position:"absolute", inset:0, zIndex:20,
          background:"rgba(3,8,16,0.95)",
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:22,
        }}>
          <div style={{
            width:60, height:60, borderRadius:"50%",
            border:"2px solid rgba(0,255,200,0.15)",
            borderTop:"2px solid #00ffcc", borderRight:"2px solid #00b8ff",
            animation:"ringRotate .7s linear infinite",
          }} />
          <div style={{ fontSize:"1rem", fontWeight:600, letterSpacing:".14em", textTransform:"uppercase" }}>{loadMsg}</div>
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".62rem", color:"rgba(200,230,212,.4)", letterSpacing:".1em" }}>Please wait...</div>
        </div>
      )}
    </main>
  );
}

// ─── Stat Card ────────────────────────────────────────────────
function StatCard({ label, value, color="#00b8ff" }) {
  return (
    <div style={{
      background:"rgba(0,255,200,0.03)", border:"1px solid rgba(0,255,200,0.1)",
      padding:"12px 10px", textAlign:"center",
    }}>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:"1.35rem", fontWeight:700, color, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:".52rem", letterSpacing:".12em", textTransform:"uppercase", color:"rgba(200,230,212,.35)", marginTop:4 }}>{label}</div>
    </div>
  );
}

// ─── Right Panel ──────────────────────────────────────────────
function RightPanel({ fps, uptime, total, classCount, topClasses, confidence, onConfChange, onStop, onSnapshot, running }) {
  return (
    <aside style={{
      gridArea:"rgt", background:"rgba(3,8,16,0.92)",
      borderLeft:"1px solid rgba(0,255,200,0.1)",
      backdropFilter:"blur(20px)", display:"flex", flexDirection:"column",
      overflow:"hidden", position:"relative", zIndex:5,
    }}>
      <div style={{ padding:"13px 18px", borderBottom:"1px solid rgba(0,255,200,0.1)" }}>
        <span style={{ fontSize:".62rem", letterSpacing:".16em", color:"rgba(200,230,212,.4)", textTransform:"uppercase" }}>System Stats</span>
      </div>

      <div style={{ padding:"14px 14px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, borderBottom:"1px solid rgba(0,255,200,0.1)" }}>
        <StatCard label="FPS" value={fps||"—"} />
        <StatCard label="Uptime" value={uptime||"0s"} />
        <StatCard label="Total Det." value={total} />
        <StatCard label="Classes" value={classCount} />
      </div>

      {/* Confidence slider */}
      <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(0,255,200,0.1)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
          <span style={{ fontSize:".62rem", letterSpacing:".12em", color:"rgba(200,230,212,.4)", textTransform:"uppercase" }}>Confidence</span>
          <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".78rem", color:"#00ffcc" }}>{confidence}%</span>
        </div>
        <input type="range" min={10} max={95} value={confidence}
          onChange={e => onConfChange(Number(e.target.value))}
          style={{ width:"100%", accentColor:"#00ffcc", cursor:"pointer" }} />
      </div>

      {/* Top classes */}
      <div style={{ padding:"13px 18px", borderBottom:"1px solid rgba(0,255,200,0.1)" }}>
        <span style={{ fontSize:".62rem", letterSpacing:".16em", color:"rgba(200,230,212,.4)", textTransform:"uppercase" }}>Top Classes</span>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"8px 14px", display:"flex", flexDirection:"column", gap:8 }}>
        {topClasses.length === 0 ? (
          <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".6rem", color:"rgba(200,230,212,.25)", textAlign:"center", padding:"20px 0", letterSpacing:".1em" }}>
            NO DATA YET
          </div>
        ) : topClasses.map((c, i) => (
          <div key={c.class} style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:".72rem", fontWeight:600, textTransform:"capitalize", width:86, flexShrink:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {getEmoji(c.class)} {c.class}
            </span>
            <div style={{ flex:1, height:5, background:"rgba(0,255,200,0.08)", borderRadius:3, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${Math.round(c.count/topClasses[0].count*100)}%`, background:getColor(c.class), borderRadius:3, transition:"width .5s" }} />
            </div>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".58rem", color:"rgba(200,230,212,.4)", width:24, textAlign:"right" }}>{c.count}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ padding:"14px 14px", borderTop:"1px solid rgba(0,255,200,0.1)", display:"flex", flexDirection:"column", gap:8 }}>
        {[
          { label:"◈ Capture Snapshot", onClick:onSnapshot, dis:!running, hoverColor:"#00b8ff" },
          { label:"◼ Terminate Session", onClick:onStop, dis:!running, hoverColor:"#ff4433" },
        ].map(({ label, onClick, dis, hoverColor }) => (
          <button key={label} onClick={onClick} disabled={dis}
            style={{
              width:"100%", padding:10, background:"transparent",
              border:"1px solid rgba(0,255,200,0.12)", color:"rgba(200,230,212,.4)",
              fontFamily:"'Rajdhani',sans-serif", fontSize:".78rem",
              fontWeight:600, letterSpacing:".1em", textTransform:"uppercase",
              cursor: dis ? "not-allowed" : "pointer", opacity: dis ? .35 : 1,
              transition:"all .2s",
            }}
            onMouseEnter={e => { if (!dis) { e.target.style.borderColor=hoverColor; e.target.style.color=hoverColor; }}}
            onMouseLeave={e => { e.target.style.borderColor="rgba(0,255,200,0.12)"; e.target.style.color="rgba(200,230,212,.4)"; }}>
            {label}
          </button>
        ))}
      </div>
    </aside>
  );
}

// ─── Footer ───────────────────────────────────────────────────
function Footer({ mode, time }) {
  return (
    <footer style={{
      gridArea:"ftr", display:"flex", alignItems:"center",
      justifyContent:"space-between", padding:"0 24px",
      borderTop:"1px solid rgba(0,255,200,0.1)",
      background:"rgba(3,8,16,0.9)", backdropFilter:"blur(20px)",
      position:"relative", zIndex:10,
    }}>
      {[
        "Neural Vision React v2.0 · YOLOv8 + OpenCV + Flask",
        `Mode: ${mode||"—"}`,
        time,
      ].map((t, i) => (
        <div key={i} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:".55rem", color:"rgba(200,230,212,.35)", letterSpacing:".1em", textTransform:"uppercase" }}>
          {t}
        </div>
      ))}
    </footer>
  );
}

// ─── Toast ────────────────────────────────────────────────────
function Toast({ message, visible }) {
  return (
    <div style={{
      position:"fixed", bottom:54, left:"50%", transform:"translateX(-50%)",
      zIndex:999, background:"rgba(3,8,16,0.95)",
      border:"1px solid rgba(0,255,200,0.35)", padding:"9px 22px",
      fontFamily:"'JetBrains Mono',monospace", fontSize:".68rem",
      color:"#00ffcc", letterSpacing:".1em", backdropFilter:"blur(12px)",
      opacity: visible ? 1 : 0, transition:"opacity .3s",
      pointerEvents:"none",
      clipPath:"polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%)",
    }}>{message}</div>
  );
}

// ─── Main App Component ───────────────────────────────────────
export default function NeuralVision() {
  // State
  const [status, setStatus] = useState("OFFLINE");
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState("Initializing");
  const [mode, setMode] = useState(null);
  const [model, setModel] = useState("nano");
  const [detections, setDetections] = useState([]);
  const [topClasses, setTopClasses] = useState([]);
  const [fps, setFps] = useState(null);
  const [uptime, setUptime] = useState(null);
  const [total, setTotal] = useState(0);
  const [confidence, setConfidence] = useState(45);
  const [toast, setToast] = useState({ msg:"", visible:false });
  const [clock, setClock] = useState("");

  // Refs
  const pollRef = useRef(null);
  const tfModelRef = useRef(null);
  const tfStreamRef = useRef(null);
  const tfRafRef = useRef(null);
  const tfFpsRef = useRef({ count:0, timer:Date.now(), fps:0 });
  const totalRef = useRef(0);
  const classCountsRef = useRef({});
  const sessionStartRef = useRef(null);

  // Clock
  useEffect(() => {
    const t = setInterval(() => {
      const n = new Date();
      setClock(`${n.toLocaleDateString()} · ${n.toTimeString().slice(0,8)}`);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Toast helper
  const showToast = useCallback((msg, dur=2500) => {
    setToast({ msg, visible:true });
    setTimeout(() => setToast(t => ({ ...t, visible:false })), dur);
  }, []);

  // ── Backend mode ──
  const startBackend = useCallback(async () => {
    setLoadMsg("Connecting to YOLOv8 Backend");
    const res = await fetch(`${API}/start`, { method:"POST" });
    const data = await res.json();
    if (data.status === "error") throw new Error(data.message);

    document.getElementById("nv-stream").src = `${API}/stream`;
    setMode("YOLOv8"); setStatus("ONLINE"); setRunning(true); setLoading(false);
    showToast("⬡ YOLOv8 Backend Active");
    sessionStartRef.current = Date.now();

    pollRef.current = setInterval(async () => {
      try {
        const r = await fetch(`${API}/detections`);
        const d = await r.json();
        setDetections(d.detections || []);
        setTopClasses(d.top_classes || []);
        setFps(d.fps?.toFixed(1));
        setTotal(d.total_detected);
        setUptime(d.uptime ? formatUptime(Math.round(d.uptime)) : "0s");
      } catch(_) {}
    }, 200);
  }, [showToast]);

  // ── Browser TF.js mode ──
  const loadTFScripts = () => new Promise((res, rej) => {
    if (window.cocoSsd) return res();
    const srcs = [
      "https://cdnjs.cloudflare.com/ajax/libs/tensorflow/4.10.0/tf.min.js",
      "https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js",
    ];
    let loaded = 0;
    srcs.forEach(src => {
      const s = document.createElement("script");
      s.src = src; s.onload = () => { if (++loaded === srcs.length) res(); };
      s.onerror = rej; document.head.appendChild(s);
    });
  });

  const drawBoxes = useCallback((canvas, preds) => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    preds.forEach(p => {
      const [x,y,w,h] = p.bbox;
      const col = getColor(p.class);
      const conf = Math.round(p.score * 100);
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.strokeRect(x,y,w,h);
      const cs = 14; ctx.lineWidth = 3;
      [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([cx,cy],i) => {
        const dx = i%2===1?-cs:cs, dy = i>=2?-cs:cs;
        ctx.beginPath(); ctx.moveTo(cx+dx,cy); ctx.lineTo(cx,cy); ctx.lineTo(cx,cy+dy); ctx.stroke();
      });
      const lbl = `${p.class} ${conf}%`;
      ctx.font = "bold 12px JetBrains Mono,monospace";
      const tw = ctx.measureText(lbl).width;
      const lx = x, ly = y>24 ? y-24 : y+h+2;
      ctx.fillStyle = col; ctx.fillRect(lx-2,ly,tw+14,20);
      ctx.fillStyle = "#000"; ctx.fillText(lbl,lx+5,ly+14);
    });
  }, []);

  const tfLoop = useCallback(async (video, canvas) => {
    if (!tfModelRef.current) return;
    if (video.readyState === 4) {
      if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
      try {
        const threshold = confidence / 100;
        const preds = await tfModelRef.current.detect(video, 20, threshold);
        drawBoxes(canvas, preds);
        const dets = preds.map(p => ({ class:p.class, confidence:p.score, bbox:p.bbox }));
        setDetections(dets);
        dets.forEach(d => { classCountsRef.current[d.class] = (classCountsRef.current[d.class]||0)+1; });
        totalRef.current += dets.length;
        setTotal(totalRef.current);
        const tc = Object.entries(classCountsRef.current)
          .sort((a,b)=>b[1]-a[1]).slice(0,8).map(([cls,count])=>({class:cls,count}));
        setTopClasses(tc);
        const f = tfFpsRef.current;
        f.count++;
        const now = Date.now();
        if (now - f.timer >= 1000) { f.fps = f.count; f.count = 0; f.timer = now; }
        setFps(f.fps || 0);
        const up = Math.round((Date.now() - sessionStartRef.current) / 1000);
        setUptime(formatUptime(up));
      } catch(_) {}
    }
    tfRafRef.current = requestAnimationFrame(() => tfLoop(video, canvas));
  }, [confidence, drawBoxes]);

  const startBrowser = useCallback(async () => {
    setLoadMsg("Loading TF.js + COCO-SSD");
    await loadTFScripts();
    tfModelRef.current = await window.cocoSsd.load({ base:"mobilenet_v2" });
    const stream = await navigator.mediaDevices.getUserMedia({
      video:{ width:{ideal:1280}, height:{ideal:720} }, audio:false,
    });
    tfStreamRef.current = stream;
    const video = document.getElementById("nv-video");
    const canvas = document.getElementById("nv-canvas");
    video.srcObject = stream;
    await new Promise(r => video.onloadedmetadata = r);
    setMode("TF.js"); setStatus("ONLINE"); setRunning(true); setLoading(false);
    sessionStartRef.current = Date.now();
    showToast("⬡ Browser Mode Active — COCO-SSD");
    tfRafRef.current = requestAnimationFrame(() => tfLoop(video, canvas));
  }, [showToast, tfLoop]);

  // ── Init ──
  const initSystem = useCallback(async () => {
    setLoading(true); setStatus("LOADING");
    setLoadMsg("Detecting Backend...");
    try {
      const r = await fetch(`${API}/status`, { signal:AbortSignal.timeout(1800) });
      if (r.ok) { await startBackend(); return; }
    } catch(_) {}
    try { await startBrowser(); }
    catch(e) {
      setLoading(false); setStatus("OFFLINE");
      showToast("❌ " + e.message, 4000);
    }
  }, [startBackend, startBrowser, showToast]);

  // ── Stop ──
  const stopSystem = useCallback(async () => {
    if (pollRef.current) clearInterval(pollRef.current);
    if (tfRafRef.current) cancelAnimationFrame(tfRafRef.current);
    if (tfStreamRef.current) tfStreamRef.current.getTracks().forEach(t=>t.stop());
    tfModelRef.current = null;
    if (mode === "YOLOv8") {
      try { await fetch(`${API}/stop`, { method:"POST" }); } catch(_) {}
      document.getElementById("nv-stream").src = "";
    } else {
      const canvas = document.getElementById("nv-canvas");
      if (canvas) canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
    }
    setRunning(false); setStatus("OFFLINE"); setMode(null);
    setDetections([]); setTopClasses([]); setFps(null); setUptime(null);
    totalRef.current = 0; classCountsRef.current = {};
    showToast("◼ Session Terminated");
  }, [mode, showToast]);

  // ── Snapshot ──
  const takeSnapshot = useCallback(async () => {
    if (mode === "YOLOv8") {
      const r = await fetch(`${API}/snapshot`);
      const d = await r.json();
      const a = document.createElement("a");
      a.href = d.image; a.download = `nv-${Date.now()}.png`; a.click();
    } else {
      const v = document.getElementById("nv-video");
      const c = document.getElementById("nv-canvas");
      const s = document.createElement("canvas");
      s.width = v.videoWidth; s.height = v.videoHeight;
      const ctx = s.getContext("2d");
      ctx.drawImage(v,0,0); ctx.drawImage(c,0,0);
      const a = document.createElement("a");
      a.href = s.toDataURL(); a.download = `nv-${Date.now()}.png`; a.click();
    }
    showToast("◈ Snapshot Saved");
  }, [mode, showToast]);

  // ── Model change ──
  const handleModelChange = useCallback((m) => {
    setModel(m);
    if (mode === "YOLOv8" && running) {
      fetch(`${API}/settings`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:`yolov8${m[0]}` }) })
        .then(()=> showToast(`⬡ Switching to YOLOv8-${m}`)).catch(()=>{});
    }
  }, [mode, running, showToast]);

  // ── Confidence update ──
  const handleConfChange = useCallback((val) => {
    setConfidence(val);
    if (mode === "YOLOv8" && running) {
      fetch(`${API}/settings`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ confidence:val/100 }) }).catch(()=>{});
    }
  }, [mode, running]);

  const classCount = Object.keys(classCountsRef.current).length || topClasses.length;

  return (
    <>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes logoPulse { 0%,100%{box-shadow:0 0 12px rgba(0,255,200,0.3)} 50%{box-shadow:0 0 28px rgba(0,255,200,0.65)} }
        @keyframes ledBlink { 0%,100%{opacity:1} 50%{opacity:.35} }
        @keyframes ringRotate { to{transform:rotate(360deg)} }
        @keyframes scanSweep { 0%{top:0%;opacity:1} 90%{opacity:.5} 100%{top:100%;opacity:0} }
        @keyframes cardIn { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
        *{margin:0;padding:0;box-sizing:border-box}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(0,255,200,0.15)}
        input[type=range]{accent-color:#00ffcc}
        body{overflow:hidden;cursor:crosshair;background:#030810}
      `}</style>

      <Starfield />
      <Toast message={toast.msg} visible={toast.visible} />

      <div style={css.app}>
        <Header
          fps={fps} objCount={detections.length} total={total}
          status={status} model={model} onModelChange={handleModelChange}
        />
        <LeftPanel detections={detections} />
        <Feed
          running={running} loading={loading} loadMsg={loadMsg}
          onStart={initSystem} fps={fps} mode={mode}
        />
        <RightPanel
          fps={fps} uptime={uptime} total={total}
          classCount={classCount} topClasses={topClasses}
          confidence={confidence} onConfChange={handleConfChange}
          onStop={stopSystem} onSnapshot={takeSnapshot} running={running}
        />
        <Footer mode={mode} time={clock} />
      </div>
    </>
  );
}
