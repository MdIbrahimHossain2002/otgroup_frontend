import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   TRADE COMMAND CENTER — Login → Dashboard Animation
   
   Props:
     onComplete  – called when animation finishes (redirect to dashboard)
     userRole    – "Admin" | "Owner" | "Staff"
     userName    – display name shown in welcome text
   ───────────────────────────────────────────── */

const PHASE = { AUTH: 0, BOOT: 1, SYNC: 2, ASSEMBLE: 3, ENTER: 4 };

const PHASE_DURATIONS = [1200, 1400, 1200, 1200, 500];

const ROLE_COLOR = {
  Admin: "#d4af37",
  Owner: "#3b82f6",
  Staff: "#22c55e",
};

const MODULES = [
  { id: "buyers",    label: "BUYERS",    value: "47",      unit: "Active",       icon: BuyersIcon },
  { id: "inventory", label: "INVENTORY", value: "2,340",   unit: "KG Stock",     icon: InventoryIcon },
  { id: "finance",   label: "FINANCE",   value: "$42.5K",  unit: "This Month",   icon: FinanceIcon },
  { id: "workers",   label: "WORKERS",   value: "23",      unit: "On Payroll",   icon: WorkersIcon },
];

const DASHBOARD_CARDS = [
  { label: "Money In",         value: "$42.5K",   sub: "This month",         color: "#22c55e" },
  { label: "Money Out",        value: "$31.2K",   sub: "This month",         color: "#ef4444" },
  { label: "Net Balance",      value: "$11.3K",   sub: "Surplus",            color: "#d4af37" },
  { label: "Pending Invoices", value: "14",        sub: "$8.7K outstanding",  color: "#f59e0b" },
  { label: "Active Buyers",    value: "47",        sub: "12 foreign · 35 local", color: "#3b82f6" },
  { label: "Inventory",        value: "2,340 KG",  sub: "Across 3 yards",     color: "#8b5cf6" },
];

/* ── SVG Icons ───────────────────────────────── */
function BuyersIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function InventoryIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
function FinanceIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}
function WorkersIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

/* ── Animated counter hook ───────────────────── */
function useCounter(target, duration, active) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    const numTarget = parseFloat(target.replace(/[^0-9.]/g, ""));
    if (isNaN(numTarget)) return;
    const steps = 40;
    const step = numTarget / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= numTarget) { setValue(numTarget); clearInterval(timer); }
      else setValue(Math.floor(current * 10) / 10);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [active, target, duration]);
  return value;
}

/* ── Connection line SVG ─────────────────────── */
function ConnectionLines({ visible }) {
  return (
    <svg
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        pointerEvents: "none", opacity: visible ? 1 : 0,
        transition: "opacity 0.6s ease",
      }}
      viewBox="0 0 520 340"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          @keyframes dashFlow {
            to { stroke-dashoffset: -20; }
          }
          @keyframes lineDraw {
            from { stroke-dashoffset: 300; }
            to   { stroke-dashoffset: 0; }
          }
          .conn-line {
            stroke: #1e3a5f;
            stroke-width: 1;
            fill: none;
            stroke-dasharray: 300;
            stroke-dashoffset: 300;
            animation: lineDraw 1.2s ease forwards;
          }
          .conn-dot {
            stroke-dasharray: 4 8;
            stroke-width: 1;
            animation: dashFlow 1.5s linear infinite;
          }
        `}</style>
      </defs>
      {/* Center to each module */}
      <line className="conn-line" x1="260" y1="170" x2="60"  y2="60"  style={{ animationDelay: "0.1s" }} />
      <line className="conn-line" x1="260" y1="170" x2="460" y2="60"  style={{ animationDelay: "0.2s" }} />
      <line className="conn-line" x1="260" y1="170" x2="60"  y2="280" style={{ animationDelay: "0.3s" }} />
      <line className="conn-line" x1="260" y1="170" x2="460" y2="280" style={{ animationDelay: "0.4s" }} />
      {/* Animated data flow dots */}
      <line className="conn-dot" x1="260" y1="170" x2="60"  y2="60"  stroke="#d4af37" style={{ animationDelay: "0.8s" }} />
      <line className="conn-dot" x1="260" y1="170" x2="460" y2="60"  stroke="#3b82f6" style={{ animationDelay: "1.0s" }} />
      <line className="conn-dot" x1="260" y1="170" x2="60"  y2="280" stroke="#22c55e" style={{ animationDelay: "1.2s" }} />
      <line className="conn-dot" x1="260" y1="170" x2="460" y2="280" stroke="#8b5cf6" style={{ animationDelay: "1.4s" }} />
    </svg>
  );
}

/* ── Module node ─────────────────────────────── */
function ModuleNode({ mod, index, visible, syncActive }) {
  const positions = [
    { top: "4%",  left: "2%" },
    { top: "4%",  right: "2%" },
    { bottom: "4%", left: "2%" },
    { bottom: "4%", right: "2%" },
  ];
  const colors = ["#d4af37", "#3b82f6", "#22c55e", "#8b5cf6"];
  const color = colors[index];
  const pos = positions[index];
  const Icon = mod.icon;

  const numVal = parseFloat(mod.value.replace(/[^0-9.]/g, ""));
  const counted = useCounter(mod.value, 800, syncActive);
  const prefix = mod.value.startsWith("$") ? "$" : "";
  const suffix = mod.value.includes("K") ? "K" : mod.value.includes(",") ? "" : "";
  const displayVal = syncActive
    ? `${prefix}${mod.value.includes("K") ? counted.toFixed(1) : Math.floor(counted).toLocaleString()}${suffix}`
    : mod.value;

  return (
    <div
      style={{
        position: "absolute", ...pos,
        width: 110, padding: "14px 12px",
        background: "#0a1628",
        border: `1px solid ${visible ? color + "55" : "transparent"}`,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
        opacity: visible ? 1 : 0,
        transform: visible ? "scale(1) translateY(0)" : "scale(0.7) translateY(10px)",
        transition: `opacity 0.5s ease ${index * 0.12}s, transform 0.5s ease ${index * 0.12}s, border-color 0.5s ease`,
      }}
    >
      <div style={{ color, opacity: 0.9 }}><Icon /></div>
      <div style={{ color: "#e8edf5", fontSize: 10, fontWeight: 700, letterSpacing: 2 }}>{mod.label}</div>
      <div style={{ color, fontSize: 18, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{displayVal}</div>
      <div style={{ color: "#6b7a99", fontSize: 9, letterSpacing: 1 }}>{mod.unit}</div>
      {syncActive && (
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 2,
          background: "#0a1628", overflow: "hidden",
        }}>
          <div style={{
            height: "100%", background: color,
            animation: "progressFill 0.9s ease forwards",
          }} />
        </div>
      )}
    </div>
  );
}

/* ── Dashboard card ──────────────────────────── */
function DashboardCard({ card, index, visible }) {
  return (
    <div style={{
      padding: "16px 14px",
      background: "#0a1628",
      border: "1px solid #1e2d4a",
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.95)",
      transition: `opacity 0.45s ease ${index * 0.08}s, transform 0.45s ease ${index * 0.08}s`,
    }}>
      <div style={{ color: "#6b7a99", fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>{card.label.toUpperCase()}</div>
      <div style={{ color: card.color, fontSize: 22, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{card.value}</div>
      <div style={{ color: "#4a5568", fontSize: 10, marginTop: 4 }}>{card.sub}</div>
    </div>
  );
}

/* ── Phase labels ────────────────────────────── */
function StatusLine({ phase, roleColor }) {
  const lines = {
    [PHASE.AUTH]:    { text: "Verifying credentials...",        color: "#6b7a99" },
    [PHASE.BOOT]:    { text: "Initializing system modules",     color: "#3b82f6" },
    [PHASE.SYNC]:    { text: "Syncing live data",               color: roleColor },
    [PHASE.ASSEMBLE]:{ text: "Assembling control center",       color: "#22c55e" },
    [PHASE.ENTER]:   { text: "Entering dashboard",              color: "#e8edf5" },
  };
  const line = lines[phase] || lines[0];
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      color: line.color, fontSize: 11, letterSpacing: 2,
      transition: "color 0.4s ease",
    }}>
      <SpinnerDot color={line.color} />
      {line.text.toUpperCase()}
    </div>
  );
}

function SpinnerDot({ color }) {
  return (
    <div style={{
      width: 6, height: 6, borderRadius: "50%",
      background: color,
      animation: "blink 1s ease-in-out infinite",
      flexShrink: 0,
    }} />
  );
}

/* ── Progress track ──────────────────────────── */
function ProgressTrack({ phase }) {
  const pct = (phase / (Object.keys(PHASE).length - 1)) * 100;
  return (
    <div style={{ width: 200, height: 2, background: "#1e2d4a", position: "relative", overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0,
        width: `${pct}%`,
        background: "#d4af37",
        transition: "width 0.8s ease",
      }} />
    </div>
  );
}

/* ── Auth ring ───────────────────────────────── */
function AuthRing({ phase, roleColor }) {
  const isVerified = phase >= PHASE.BOOT;
  const isEntering = phase >= PHASE.ENTER;
  const size = isEntering ? 600 : isVerified ? 80 : 110;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      border: `2px solid ${isVerified ? roleColor : "#1e3a5f"}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative",
      transition: "width 1s cubic-bezier(0.4,0,0.2,1), height 1s cubic-bezier(0.4,0,0.2,1), border-color 0.5s ease, opacity 0.8s ease",
      opacity: isEntering ? 0 : 1,
      flexShrink: 0,
    }}>
      {/* Spinning outer ring */}
      <div style={{
        position: "absolute", inset: -8, borderRadius: "50%",
        border: "1px solid transparent",
        borderTopColor: roleColor,
        borderRightColor: roleColor + "44",
        animation: "spin 2s linear infinite",
        opacity: !isVerified ? 1 : 0,
        transition: "opacity 0.4s ease",
      }} />
      {/* Icon */}
      <div style={{
        color: isVerified ? roleColor : "#3b82f6",
        transition: "color 0.5s ease",
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: isVerified ? "scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)" : "none",
      }}>
        {isVerified ? <CheckIcon /> : <LockIcon />}
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────── */
export default function LoginToDashboardAnimation({
  onComplete,
  userRole = "Admin",
  userName = "Rajib",
}) {
  const [phase, setPhase] = useState(PHASE.AUTH);
  const roleColor = ROLE_COLOR[userRole] || ROLE_COLOR.Admin;

  useEffect(() => {
    let elapsed = 0;
    const timers = PHASE_DURATIONS.map((dur, i) => {
      elapsed += dur;
      return setTimeout(() => setPhase(i + 1), elapsed);
    });
    const doneTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, elapsed + 50);
    return () => { timers.forEach(clearTimeout); clearTimeout(doneTimer); };
  }, []);

  const showModules   = phase >= PHASE.BOOT;
  const showSync      = phase >= PHASE.SYNC;
  const showAssemble  = phase >= PHASE.ASSEMBLE;
  const isEntering    = phase >= PHASE.ENTER;

  return (
    <>
      {/* ── Injected keyframes ── */}
      <style>{CSS_KEYFRAMES}</style>

      {/* ── Root overlay ── */}
      <div style={{
        position: "fixed", inset: 0,
        background: "#060d1a",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        overflow: "hidden",
        zIndex: 9999,
        opacity: 1,
      }}>

        {/* Background grid */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `
            linear-gradient(to right, #0e1a2e 1px, transparent 1px),
            linear-gradient(to bottom, #0e1a2e 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          opacity: 0.5,
        }} />

        {/* Corner badges */}
        <CornerBadge position="tl" />
        <CornerBadge position="tr" roleColor={roleColor} userRole={userRole} />
        <CornerBadge position="bl" />
        <CornerBadge position="br" phase={phase} />

        {/* ── Auth phase: centered ring + title ── */}
        <div style={{
          position: "relative", zIndex: 2,
          display: "flex", flexDirection: "column",
          alignItems: "center", gap: 32,
          opacity: showAssemble ? 0 : 1,
          transform: showAssemble ? "scale(0.92)" : "scale(1)",
          transition: "opacity 0.5s ease, transform 0.5s ease",
          pointerEvents: "none",
        }}>

          {/* Title */}
          <div style={{
            color: "#e8edf5", fontSize: 11, letterSpacing: 5,
            fontWeight: 600, marginBottom: 12,
            animation: "fadeSlideUp 0.6s ease forwards",
            opacity: 0,
          }}>
            TRADE COMMAND CENTER
          </div>

          {/* Ring + icon */}
          <AuthRing phase={phase} roleColor={roleColor} />

          {/* Role tag */}
          <div style={{
            marginTop: 4,
            padding: "4px 14px",
            border: `1px solid ${roleColor}44`,
            color: roleColor,
            fontSize: 10, letterSpacing: 3, fontWeight: 700,
            opacity: showModules ? 1 : 0,
            transform: showModules ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 0.5s ease 0.2s, transform 0.5s ease 0.2s",
          }}>
            {userRole.toUpperCase()} · {userName}
          </div>

          {/* Module grid (boot phase) */}
          <div style={{
            position: "relative", width: 520, height: 340, marginTop: 12,
            opacity: showModules && !showAssemble ? 1 : 0,
            transition: "opacity 0.4s ease",
          }}>
            <ConnectionLines visible={showModules && !showAssemble} />
            {/* Center node */}
            <div style={{
              position: "absolute",
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: 48, height: 48,
              border: `1px solid ${roleColor}66`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: roleColor,
            }}>
              <GridIcon />
            </div>
            {MODULES.map((mod, i) => (
              <ModuleNode
                key={mod.id}
                mod={mod}
                index={i}
                visible={showModules && !showAssemble}
                syncActive={showSync && !showAssemble}
              />
            ))}
          </div>

          {/* Status line */}
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <StatusLine phase={phase} roleColor={roleColor} />
            <ProgressTrack phase={phase} />
          </div>
        </div>

        {/* ── Assemble phase: dashboard cards grid ── */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 3,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          gap: 40, padding: 60,
          opacity: showAssemble ? 1 : 0,
          transition: "opacity 0.6s ease",
          pointerEvents: "none",
        }}>
          {/* Dashboard header */}
          <div style={{ width: "100%", maxWidth: 640, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: "#e8edf5", fontSize: 14, fontWeight: 700, letterSpacing: 3 }}>
                CONTROL CENTER
              </div>
              <div style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, marginTop: 2 }}>
                LIVE · {new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }).toUpperCase()}
              </div>
            </div>
            <div style={{
              padding: "4px 12px",
              border: `1px solid ${roleColor}44`,
              color: roleColor,
              fontSize: 9, letterSpacing: 3,
            }}>
              {userRole.toUpperCase()}
            </div>
          </div>

          {/* Cards grid */}
          <div style={{
            width: "100%", maxWidth: 680,
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20,
          }}>
            {DASHBOARD_CARDS.map((card, i) => (
              <DashboardCard key={card.label} card={card} index={i} visible={showAssemble} />
            ))}
          </div>

          {/* Recent activity stub */}
          <div style={{
            width: "100%", maxWidth: 680,
            border: "1px solid #1e2d4a",
            padding: "20px 24px",
            opacity: showAssemble ? 1 : 0,
            transform: showAssemble ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 0.5s ease 0.6s, transform 0.5s ease 0.6s",
          }}>
            <div style={{ color: "#6b7a99", fontSize: 9, letterSpacing: 2, marginBottom: 10 }}>RECENT ACTIVITY</div>
            {ACTIVITY_FEED.map((item, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "6px 0",
                borderTop: i > 0 ? "1px solid #0e1a2e" : "none",
                opacity: showAssemble ? 1 : 0,
                transition: `opacity 0.3s ease ${0.7 + i * 0.08}s`,
              }}>
                <div style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: item.color, flexShrink: 0,
                }} />
                <div style={{ color: "#8899aa", fontSize: 10, flex: 1 }}>{item.text}</div>
                <div style={{ color: "#3a4a5a", fontSize: 9 }}>{item.time}</div>
              </div>
            ))}
          </div>

          {/* Enter prompt */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            color: isEntering ? "#e8edf5" : "#4a5568",
            fontSize: 10, letterSpacing: 3,
            transition: "color 0.4s ease",
          }}>
            <SpinnerDot color={isEntering ? "#d4af37" : "#4a5568"} />
            {isEntering ? "ENTERING DASHBOARD..." : "LOADING COMPLETE"}
          </div>
        </div>

        {/* ── Scan line overlay ── */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 4px)",
        }} />
      </div>
    </>
  );
}

/* ── Corner badges ───────────────────────────── */
function CornerBadge({ position, roleColor, userRole, phase }) {
  const styles = {
    tl: { top: 16, left: 16 },
    tr: { top: 16, right: 16 },
    bl: { bottom: 16, left: 16 },
    br: { bottom: 16, right: 16 },
  };
  const textMap = {
    tl: { line1: "SYS", line2: "v2.1.0" },
    tr: roleColor ? { line1: userRole?.toUpperCase(), line2: "AUTHENTICATED", color: roleColor } : null,
    bl: { line1: new Date().toLocaleDateString("en-IN"), line2: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) },
    br: phase !== undefined ? { line1: "PHASE", line2: `${phase + 1} / ${Object.keys(PHASE).length}` } : null,
  };
  const info = textMap[position];
  if (!info) return null;
  return (
    <div style={{
      position: "absolute", ...styles[position],
      color: info.color || "#2a3a4a", fontSize: 8, letterSpacing: 2,
      lineHeight: 1.8, textAlign: position.endsWith("r") ? "right" : "left",
      fontVariantNumeric: "tabular-nums",
    }}>
      <div>{info.line1}</div>
      <div>{info.line2}</div>
    </div>
  );
}

/* ── Static data ─────────────────────────────── */
const ACTIVITY_FEED = [
  { text: "Invoice #INV-2024-089 created for Hanif Trading Co.",  time: "2 min ago",  color: "#3b82f6" },
  { text: "Salary sheet approved for March 2024 (23 workers)",    time: "18 min ago", color: "#22c55e" },
  { text: "Purchase entry: 480 KG Grade-A from Supplier #12",     time: "1 hr ago",   color: "#d4af37" },
  { text: "Payment received $4.2K — Zara Exports Ltd.",          time: "3 hr ago",   color: "#22c55e" },
];

/* ── Keyframes ───────────────────────────────── */
const CSS_KEYFRAMES = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.25; }
  }
  @keyframes scaleIn {
    from { transform: scale(0.4); opacity: 0; }
    to   { transform: scale(1);   opacity: 1; }
  }
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes progressFill {
    from { width: 0%; }
    to   { width: 100%; }
  }
`;
