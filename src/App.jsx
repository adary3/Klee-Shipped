import { useState, useEffect, useRef } from "react";

const SUPABASE_URL = "https://ggrgdegdgpquqntzvrqp.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdncmdkZWdkZ3BxdXFudHp2cnFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5NjAwMjksImV4cCI6MjA5NTUzNjAyOX0.NafgBu0mbwyXD9X8AoFlQaRCFcYUqiGEcaDO2LfyAcY";

const sb = async (table, method = "GET", body = null, filter = "") => {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${filter}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Prefer": method === "POST" ? "return=representation" : "",
    },
    body: body ? JSON.stringify(body) : null,
  });
  try { return await res.json(); } catch { return null; }
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const fmt = d => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const G = {
  bg: "#06050A", surface: "#0D0C10", surface2: "#111018",
  border: "#1A1820", borderLit: "#2A2835",
  gold: "#D4AF72", goldDim: "#8B6914", goldGlow: "rgba(212,175,114,0.08)",
  white: "#F0EBE0", gray: "#555", grayMid: "#888", dim: "#222",
  red: "#C0392B", green: "#1D9E75",
};

const STAKES = [
  "Post a public apology thread",
  "Delete one live project",
  "Donate to a cause I hate",
  "Write a public post-mortem",
  "Go 48h off social media",
  "Custom stake",
];

const useCountdown = (deadline) => {
  const [time, setTime] = useState({});
  useEffect(() => {
    const calc = () => {
      const diff = new Date(deadline) - new Date();
      if (diff <= 0) return setTime({ expired: true });
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pct = Math.max(0, Math.min(100, ((new Date(deadline) - new Date()) / (new Date(deadline) - new Date(deadline) - 7 * 86400000)) * 100));
      setTime({ d, h, m, s, diff, pct: 100 - Math.max(0, diff / (7 * 86400000) * 100) });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [deadline]);
  return time;
};

const serif = { fontFamily: "'Playfair Display', serif" };
const mono = { fontFamily: "'JetBrains Mono', monospace" };
const syne = { fontFamily: "'Syne', sans-serif" };

const Btn = ({ children, onClick, variant = "gold", style = {}, disabled = false }) => (
  <button onClick={onClick} disabled={disabled} style={{
    padding: "10px 20px", borderRadius: 8, fontSize: 13, fontWeight: 500,
    cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.2s", ...syne,
    ...(variant === "gold" ? { background: G.gold, color: G.bg, border: "none", opacity: disabled ? 0.4 : 1 } : {}),
    ...(variant === "ghost" ? { background: "transparent", color: G.gray, border: `0.5px solid ${G.border}` } : {}),
    ...(variant === "danger" ? { background: "transparent", color: G.red, border: `0.5px solid ${G.red}33` } : {}),
    ...style,
  }}>{children}</button>
);

const Input = ({ value, onChange, placeholder, style = {}, onKeyDown }) => (
  <input value={value} onChange={onChange} placeholder={placeholder} onKeyDown={onKeyDown}
    style={{ width: "100%", background: G.surface2, border: `0.5px solid ${G.border}`, borderRadius: 8, color: G.white, fontSize: 13, padding: "10px 14px", outline: "none", ...syne, ...style }}
    onFocus={e => e.target.style.borderColor = G.gold}
    onBlur={e => e.target.style.borderColor = G.border} />
);

const Textarea = ({ value, onChange, placeholder, rows = 3 }) => (
  <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
    style={{ width: "100%", background: G.surface2, border: `0.5px solid ${G.border}`, borderRadius: 8, color: G.white, fontSize: 13, padding: "10px 14px", outline: "none", resize: "vertical", ...syne, boxSizing: "border-box" }}
    onFocus={e => e.target.style.borderColor = G.gold}
    onBlur={e => e.target.style.borderColor = G.border} />
);

const Modal = ({ children, onClose }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" }}>
    <div style={{ background: G.surface, border: `0.5px solid ${G.borderLit}`, borderRadius: 14, padding: "2rem", width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
      {children}
    </div>
  </div>
);

// ── COUNTDOWN DISPLAY ─────────────────────────────────────────
function Countdown({ deadline, name }) {
  const t = useCountdown(deadline);
  const urgent = t.diff < 86400000 * 2;

  if (t.expired) return (
    <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
      <div style={{ fontSize: 32, ...serif, color: G.red, marginBottom: 6 }}>Time's up.</div>
      <div style={{ fontSize: 13, color: G.gray }}>Did you ship or lie?</div>
    </div>
  );

  return (
    <div style={{ margin: "1rem 0" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
        {[["d", t.d], ["h", t.h], ["m", t.m], ["s", t.s]].map(([l, v]) => (
          <div key={l} style={{ background: urgent ? "rgba(192,57,43,0.08)" : G.goldGlow, border: `0.5px solid ${urgent ? G.red + "44" : G.goldDim + "44"}`, borderRadius: 10, padding: "14px 8px", textAlign: "center" }}>
            <div style={{ fontSize: 36, fontWeight: 600, color: urgent ? G.red : G.gold, lineHeight: 1, ...mono }}>{String(v).padStart(2, "0")}</div>
            <div style={{ fontSize: 10, color: G.gray, marginTop: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ height: 4, background: G.border, borderRadius: 2, marginTop: 12, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.min(100, t.pct || 0)}%`, background: urgent ? G.red : G.gold, borderRadius: 2, transition: "width 1s" }} />
      </div>
    </div>
  );
}

// ── COMMITMENT CARD ───────────────────────────────────────────
function CommitmentCard({ c, onUpdate, onShip, onKill }) {
  const [update, setUpdate] = useState("");
  const [showUpdates, setShowUpdates] = useState(false);

  const addUpdate = () => {
    if (!update.trim()) return;
    const entry = { text: update, date: Date.now() };
    const updates = [...(c.updates || []), entry];
    onUpdate(c.id, { updates });
    setUpdate("");
  };

  const shareShip = () => {
    const text = encodeURIComponent(`Just shipped "${c.name}" — committed publicly, delivered. No excuses.\n\nshipped.kleeonai.com\n\n#SHIPPED #BuildInPublic`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  };

  const isShipped = c.status === "shipped";
  const isKilled = c.status === "killed";

  return (
    <div style={{ background: G.surface, border: `0.5px solid ${G.border}`, borderRadius: 12, padding: "1.25rem", marginBottom: 10, borderLeft: `2px solid ${isShipped ? G.gold : isKilled ? G.red : G.goldDim}`, opacity: isKilled ? 0.6 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1, paddingRight: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: G.white, ...syne, marginBottom: 4 }}>{c.name}</div>
          <div style={{ fontSize: 11, color: G.gray, ...mono }}>{fmt(c.created_at)} · deadline {fmt(c.deadline)}</div>
        </div>
        <span style={{ fontSize: 9, padding: "3px 10px", borderRadius: 20, letterSpacing: "0.07em", ...mono, background: isShipped ? G.goldGlow : isKilled ? "rgba(192,57,43,0.08)" : "rgba(139,105,20,0.12)", color: isShipped ? G.gold : isKilled ? G.red : G.goldDim, border: `0.5px solid ${isShipped ? G.gold + "44" : isKilled ? G.red + "44" : G.goldDim + "44"}` }}>
          {isShipped ? "SHIPPED" : isKilled ? "KILLED" : "TICKING"}
        </span>
      </div>

      {!isShipped && !isKilled && <Countdown deadline={c.deadline} name={c.name} />}

      {c.why && <div style={{ fontSize: 12, color: G.gray, fontStyle: "italic", ...serif, margin: "8px 0", paddingLeft: 12, borderLeft: `1px solid ${G.border}` }}>"{c.why}"</div>}
      {c.stake && <div style={{ fontSize: 11, color: G.goldDim, ...mono, marginBottom: 8 }}>stake — {c.stake}</div>}

      {(c.updates || []).length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <div onClick={() => setShowUpdates(!showUpdates)} style={{ fontSize: 11, color: G.gray, cursor: "pointer", ...mono, marginBottom: 4 }}>
            {showUpdates ? "▾" : "▸"} {c.updates.length} update{c.updates.length > 1 ? "s" : ""}
          </div>
          {showUpdates && (c.updates || []).map((u, i) => (
            <div key={i} style={{ fontSize: 12, color: G.grayMid, padding: "4px 0 4px 10px", borderLeft: `1px solid ${G.border}` }}>
              <span style={{ color: G.gray, ...mono, fontSize: 10 }}>{fmt(u.date)}</span> — {u.text}
            </div>
          ))}
        </div>
      )}

      {!isShipped && !isKilled && (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <Input value={update} onChange={e => setUpdate(e.target.value)} placeholder="Day X — what happened today..." onKeyDown={e => e.key === "Enter" && addUpdate()} style={{ fontSize: 12 }} />
            <Btn onClick={addUpdate} style={{ padding: "8px 14px", fontSize: 12, flexShrink: 0 }}>Log</Btn>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <Btn onClick={() => onShip(c.id)} style={{ flex: 1, padding: "8px" }}>Ship it ✓</Btn>
            <Btn onClick={() => onKill(c.id)} variant="danger" style={{ flex: 1, padding: "8px" }}>Kill it ✗</Btn>
          </div>
        </div>
      )}

      {isShipped && (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Btn onClick={shareShip} style={{ flex: 1, padding: "8px", fontSize: 12 }}>Share the W on X →</Btn>
          <Btn onClick={() => { const t = encodeURIComponent(`Just shipped "${c.name}" — committed publicly, delivered.\n\nshipped.kleeonai.com\n\n#SHIPPED`); window.open(`https://www.linkedin.com/sharing/share-offsite/?url=https://shipped.kleeonai.com&summary=${t}`, "_blank"); }} variant="ghost" style={{ flex: 1, padding: "8px", fontSize: 12 }}>Share on LinkedIn</Btn>
        </div>
      )}
    </div>
  );
}

// ── COMMITMENT RITUAL ─────────────────────────────────────────
function CommitRitual({ onSubmit, onClose }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [why, setWhy] = useState("");
  const [stake, setStake] = useState("");
  const [customStake, setCustomStake] = useState("");

  const finalStake = stake === "Custom stake" ? customStake : stake;

  const submit = () => {
    if (!name || !deadline || !finalStake) return;
    onSubmit({ id: uid(), name, deadline, why, stake: finalStake, status: "active", updates: [], created_at: Date.now() });
    onClose();
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <div style={{ fontSize: 22, ...serif, color: G.gold, marginBottom: 4 }}>Make a commitment.</div>
        <div style={{ fontSize: 12, color: G.gray }}>Step {step} of 3 — no take-backs.</div>
        <div style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 10 }}>
          {[1, 2, 3].map(s => <div key={s} style={{ width: 24, height: 2, borderRadius: 1, background: step >= s ? G.gold : G.border }} />)}
        </div>
      </div>

      {step === 1 && (
        <div>
          <div style={{ fontSize: 12, color: G.gray, marginBottom: 8, ...mono }}>What are you building?</div>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Name it. Be specific." style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 12, color: G.gray, marginBottom: 8, ...mono }}>Deadline</div>
          <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
            style={{ width: "100%", background: G.surface2, border: `0.5px solid ${G.border}`, borderRadius: 8, color: G.white, fontSize: 13, padding: "10px 14px", outline: "none", marginBottom: 16, boxSizing: "border-box" }} />
          <div style={{ fontSize: 12, color: G.gray, marginBottom: 8, ...mono }}>Why does this matter? (optional)</div>
          <Textarea value={why} onChange={e => setWhy(e.target.value)} placeholder="One sentence. Why is this worth committing to?" rows={2} />
          <Btn onClick={() => name && deadline && setStep(2)} disabled={!name || !deadline} style={{ width: "100%", marginTop: 16 }}>Next →</Btn>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ fontSize: 13, color: G.white, marginBottom: 4, ...syne }}>Choose your stake.</div>
          <div style={{ fontSize: 12, color: G.gray, marginBottom: 16 }}>What happens if you miss? Make it hurt.</div>
          <div style={{ display: "grid", gap: 6, marginBottom: 16 }}>
            {STAKES.map(s => (
              <div key={s} onClick={() => setStake(s)} style={{ padding: "10px 14px", borderRadius: 8, border: `0.5px solid ${stake === s ? G.gold : G.border}`, background: stake === s ? G.goldGlow : "transparent", color: stake === s ? G.gold : G.gray, fontSize: 13, cursor: "pointer", transition: "all 0.15s" }}>{s}</div>
            ))}
          </div>
          {stake === "Custom stake" && <Input value={customStake} onChange={e => setCustomStake(e.target.value)} placeholder="Define your consequence..." style={{ marginBottom: 16 }} />}
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={() => setStep(1)} variant="ghost" style={{ flex: 1 }}>← Back</Btn>
            <Btn onClick={() => finalStake && setStep(3)} disabled={!finalStake} style={{ flex: 1 }}>Next →</Btn>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <div style={{ fontSize: 13, color: G.gold, marginBottom: 16, textAlign: "center", ...serif, fontStyle: "italic" }}>The internet is watching.</div>
          <div style={{ background: G.surface2, border: `0.5px solid ${G.border}`, borderRadius: 10, padding: "1rem", marginBottom: 20 }}>
            <div style={{ fontSize: 15, color: G.white, fontWeight: 500, marginBottom: 8 }}>{name}</div>
            <div style={{ fontSize: 12, color: G.gray, ...mono, marginBottom: 4 }}>deadline — {deadline}</div>
            {why && <div style={{ fontSize: 12, color: G.gray, fontStyle: "italic", ...serif, marginBottom: 4 }}>"{why}"</div>}
            <div style={{ fontSize: 12, color: G.goldDim, ...mono }}>stake — {finalStake}</div>
          </div>
          <div style={{ fontSize: 12, color: G.gray, textAlign: "center", marginBottom: 16 }}>Once posted, this is public. No editing. No deleting.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={() => setStep(2)} variant="ghost" style={{ flex: 1 }}>← Back</Btn>
            <Btn onClick={submit} style={{ flex: 1, background: G.gold, color: G.bg }}>I commit. Post it.</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ── GRAVEYARD ─────────────────────────────────────────────────
function Graveyard({ items }) {
  const dead = items.filter(c => c.status === "killed");

  if (dead.length === 0) return (
    <div style={{ textAlign: "center", padding: "2rem", color: G.dim }}>
      <div style={{ fontSize: 14, ...serif, fontStyle: "italic", marginBottom: 4 }}>The graveyard is empty.</div>
      <div style={{ fontSize: 12 }}>You haven't killed anything yet. That's either impressive or dishonest.</div>
    </div>
  );

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {dead.map(c => (
        <div key={c.id} style={{ background: "rgba(192,57,43,0.04)", border: `0.5px solid rgba(192,57,43,0.15)`, borderRadius: 12, padding: "1.25rem", position: "relative" }}>
          <div style={{ fontSize: 10, color: "#3A2020", ...mono, marginBottom: 8, letterSpacing: "0.08em" }}>✝ KILLED · {fmt(c.deadline)}</div>
          <div style={{ fontSize: 15, color: "#3A2828", textDecoration: "line-through", ...syne, marginBottom: 6 }}>{c.name}</div>
          {c.epitaph ? (
            <div style={{ fontSize: 13, color: "#2A1818", fontStyle: "italic", ...serif, lineHeight: 1.6 }}>"{c.epitaph}"</div>
          ) : (
            <div style={{ fontSize: 12, color: "#2A1818", fontStyle: "italic", ...serif }}>No last words.</div>
          )}
          <div style={{ fontSize: 10, color: "#2A1818", ...mono, marginTop: 8 }}>stake unpaid — {c.stake}</div>
        </div>
      ))}
    </div>
  );
}

// ── LEADERBOARD ───────────────────────────────────────────────
function Leaderboard({ items }) {
  const [filter, setFilter] = useState("all");
  const builders = [
    { name: "@kleeonai", loc: "Kigali, RW", ships: items.filter(c => c.status === "shipped").length, kills: items.filter(c => c.status === "killed").length, you: true },
    { name: "@tunde_builds", loc: "Lagos, NG", ships: 8, kills: 5 },
    { name: "@nairobi_dev", loc: "Nairobi, KE", ships: 6, kills: 1 },
    { name: "@accra_builder", loc: "Accra, GH", ships: 4, kills: 4 },
  ].sort((a, b) => (b.ships + b.kills) - (a.ships + a.kills));

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: "1rem" }}>
        {["all", "weekly", "monthly"].map(f => (
          <span key={f} onClick={() => setFilter(f)} style={{ fontSize: 11, padding: "4px 12px", borderRadius: 20, cursor: "pointer", border: `0.5px solid ${filter === f ? G.gold : G.border}`, background: filter === f ? G.goldGlow : "transparent", color: filter === f ? G.gold : G.gray, ...mono }}>
            {f}
          </span>
        ))}
      </div>
      {builders.map((b, i) => (
        <div key={b.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `0.5px solid ${G.border}` }}>
          <div style={{ fontSize: 12, color: G.dim, width: 20, ...mono }}>0{i + 1}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: b.you ? G.gold : G.grayMid, ...mono }}>{b.name}</div>
            <div style={{ fontSize: 10, color: G.dim }}>{b.loc}</div>
          </div>
          <div style={{ fontSize: 12, color: G.gray, ...mono }}>{b.ships}↑ {b.kills}✗</div>
          {b.you && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 12, background: G.goldGlow, color: G.gold, border: `0.5px solid ${G.gold}44`, ...mono }}>you</span>}
          {i === 0 && !b.you && <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 12, background: G.goldGlow, color: G.gold, border: `0.5px solid ${G.gold}44`, ...mono }}>leader</span>}
        </div>
      ))}
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────
const TABS = [
  { id: "arena", label: "Arena" },
  { id: "graveyard", label: "Graveyard" },
  { id: "leaderboard", label: "Leaderboard" },
];

export default function App() {
  const [commitments, setCommitments] = useState([]);
  const [tab, setTab] = useState("arena");
  const [showRitual, setShowRitual] = useState(false);
  const [killModal, setKillModal] = useState(null);
  const [epitaph, setEpitaph] = useState("");

  useEffect(() => {
    sb("shipped_commitments", "GET", null, "?order=created_at.desc").then(rows => {
      if (rows && rows.length > 0) setCommitments(rows);
    });
  }, []);

  const addCommitment = async (c) => {
    setCommitments([c, ...commitments]);
    await sb("shipped_commitments", "POST", c);
  };

  const updateCommitment = async (id, data) => {
    setCommitments(commitments.map(c => c.id === id ? { ...c, ...data } : c));
    await sb("shipped_commitments", "PATCH", data, `?id=eq.${id}`);
  };

  const shipIt = (id) => updateCommitment(id, { status: "shipped" });

  const killIt = async () => {
    if (!killModal) return;
    updateCommitment(killModal, { status: "killed", epitaph });
    setKillModal(null); setEpitaph("");
  };

  const shipped = commitments.filter(c => c.status === "shipped").length;
  const killed = commitments.filter(c => c.status === "killed").length;
  const active = commitments.filter(c => c.status === "active").length;
  const rate = commitments.length > 0 ? Math.round((shipped / (shipped + killed || 1)) * 100) : 0;

  return (
    <div style={{ background: G.bg, minHeight: "100vh", ...syne, color: G.white }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Syne:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::placeholder{color:#2A2A2A!important;}
        input,textarea,select{color-scheme:dark;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:#1A1A1A;border-radius:3px;}
        @media(max-width:640px){.nav-tabs{flex-wrap:wrap;}.stat-grid{grid-template-columns:repeat(2,1fr)!important;}}
      `}</style>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "2rem 1.25rem" }}>

        <div style={{ textAlign: "center", marginBottom: "2.5rem", paddingBottom: "2rem", borderBottom: `0.5px solid ${G.border}` }}>
          <div style={{ fontSize: 11, color: G.goldDim, letterSpacing: "0.15em", textTransform: "uppercase", ...mono, marginBottom: 10 }}>kleeonai presents</div>
          <div style={{ fontSize: 52, ...serif, color: G.white, lineHeight: 1, marginBottom: 6 }}>SHIPPED<span style={{ color: G.gold }}>.</span></div>
          <div style={{ fontSize: 14, color: G.gray, marginBottom: 2 }}>The internet is watching.</div>
          <div style={{ fontSize: 11, color: G.dim, ...mono }}>post it · commit · ship or die publicly</div>

          <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 16, flexWrap: "wrap" }}>
            {Array(shipped).fill(null).map((_, i) => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: G.gold }} />)}
            {Array(killed).fill(null).map((_, i) => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: G.red + "66" }} />)}
            {Array(active).fill(null).map((_, i) => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: G.goldDim }} />)}
          </div>
        </div>

        <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: "2rem" }}>
          {[["Shipped", shipped, G.gold], ["Killed", killed, G.red], ["Ship rate", `${rate}%`, G.white], ["Active", active, G.goldDim]].map(([l, v, c]) => (
            <div key={l} style={{ background: G.surface, border: `0.5px solid ${G.border}`, borderRadius: 10, padding: "12px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 600, color: c, ...serif }}>{v}</div>
              <div style={{ fontSize: 10, color: G.gray, textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>

        <div className="nav-tabs" style={{ display: "flex", gap: 4, marginBottom: "1.5rem", background: G.surface, padding: 4, borderRadius: 10, border: `0.5px solid ${G.border}` }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "8px", borderRadius: 7, border: "none", background: tab === t.id ? G.surface2 : "transparent", color: tab === t.id ? G.gold : G.gray, fontSize: 13, cursor: "pointer", ...syne, borderTop: tab === t.id ? `1px solid ${G.border}` : "1px solid transparent", transition: "all 0.15s" }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "arena" && (
          <div>
            <Btn onClick={() => setShowRitual(true)} style={{ width: "100%", marginBottom: "1.5rem", padding: "14px", fontSize: 14 }}>
              + Post a new commitment →
            </Btn>

            {commitments.filter(c => c.status === "active").length === 0 && commitments.filter(c => c.status === "shipped").length === 0 && (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: G.dim }}>
                <div style={{ fontSize: 16, ...serif, fontStyle: "italic", marginBottom: 8, color: G.gray }}>No commitments yet.</div>
                <div style={{ fontSize: 13 }}>The arena is empty. That's on you.</div>
              </div>
            )}

            {commitments.filter(c => c.status === "active").map(c => (
              <CommitmentCard key={c.id} c={c}
                onUpdate={updateCommitment}
                onShip={shipIt}
                onKill={(id) => setKillModal(id)} />
            ))}

            {commitments.filter(c => c.status === "shipped").length > 0 && (
              <div>
                <div style={{ fontSize: 10, color: G.dim, ...mono, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, marginTop: 20 }}>Shipped</div>
                {commitments.filter(c => c.status === "shipped").map(c => (
                  <CommitmentCard key={c.id} c={c} onUpdate={updateCommitment} onShip={shipIt} onKill={(id) => setKillModal(id)} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "graveyard" && <Graveyard items={commitments} />}
        {tab === "leaderboard" && <Leaderboard items={commitments} />}

        <div style={{ textAlign: "center", marginTop: "3rem", paddingTop: "1.5rem", borderTop: `0.5px solid ${G.border}` }}>
          <div style={{ fontSize: 12, color: G.dim, ...serif, fontStyle: "italic", marginBottom: 6 }}>
            "Gentlemen by day. Philosopher by night. Contrarian by necessity. Rebel by fate & anarchist by choice."
          </div>
          <div style={{ fontSize: 10, color: G.dim, ...mono }}>shipped.kleeonai.com · by Klee, Kigali</div>
        </div>
      </div>

      {showRitual && <CommitRitual onSubmit={addCommitment} onClose={() => setShowRitual(false)} />}

      {killModal && (
        <Modal onClose={() => setKillModal(null)}>
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <div style={{ fontSize: 20, ...serif, color: G.red, marginBottom: 6 }}>Kill it.</div>
            <div style={{ fontSize: 12, color: G.gray }}>Write the epitaph. One sentence. Honest.</div>
          </div>
          <Textarea value={epitaph} onChange={e => setEpitaph(e.target.value)} placeholder="Why did it die? Be brutal." rows={3} />
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn onClick={() => setKillModal(null)} variant="ghost" style={{ flex: 1 }}>Cancel</Btn>
            <Btn onClick={killIt} variant="danger" style={{ flex: 1, border: `0.5px solid ${G.red}`, color: G.red }}>Bury it.</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
