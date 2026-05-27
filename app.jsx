// Mauli Electrical — Adelaide
// Industrial dark hi-fi site, React + Babel inline, Spline web-component for 3D.

const { useState, useEffect, useRef, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "density": "regular",
  "accent": "#facc15",
  "showStatusBar": true
}/*EDITMODE-END*/;

const PHONE = "+61 433 059 951";
const PHONE_TEL = "+61433059951";
const SPLINE_URL = "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode";

// ─────────────────────────────────────────────────────────────────────
// Tiny inline icons (lucide-style strokes)
// ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, stroke = "currentColor", strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
       stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const IconBolt    = (p) => <Icon {...p} d={<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />} />;
const IconPhone   = (p) => <Icon {...p} d={<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />} />;
const IconArrow   = (p) => <Icon {...p} d={<><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>} />;
const IconCheck   = (p) => <Icon {...p} d={<polyline points="20 6 9 17 4 12" />} />;
const IconStar    = (p) => <Icon {...p} d={<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />} />;
const IconClock   = (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>} />;
const IconShield  = (p) => <Icon {...p} d={<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>} />;
const IconWrench  = (p) => <Icon {...p} d={<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L2 19l3 3 7.3-7.3a4 4 0 0 0 5.4-5.4l-3 3-2-2 3-3z"/>} />;
const IconHouse   = (p) => <Icon {...p} d={<><path d="M3 12 12 3l9 9"/><path d="M5 10v10h14V10"/></>} />;
const IconPlug    = (p) => <Icon {...p} d={<><path d="M12 22v-5"/><path d="M9 7V2"/><path d="M15 7V2"/><path d="M5 11h14v3a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-3z"/></>} />;
const IconLight   = (p) => <Icon {...p} d={<><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.5.4 1 1 1 1.7V18h6v-1.6c0-.7.5-1.3 1-1.7A7 7 0 0 0 12 2z"/></>} />;
const IconChip    = (p) => <Icon {...p} d={<><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></>} />;
const IconAlert   = (p) => <Icon {...p} d={<><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>} />;

// ─────────────────────────────────────────────────────────────────────
// Live clock for Adelaide
// ─────────────────────────────────────────────────────────────────────
function useAdelaideTime() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);
  return new Intl.DateTimeFormat("en-AU", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Australia/Adelaide",
  }).format(t);
}

// ─────────────────────────────────────────────────────────────────────
// Spline scene
// ─────────────────────────────────────────────────────────────────────
function SplineScene({ url = SPLINE_URL, className = "", label = "Loading 3D scene" }) {
  const ref = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | loaded | failed

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onLoad = () => setStatus("loaded");
    const onError = () => setStatus("failed");
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    const timer = setTimeout(() => {
      setStatus((s) => (s === "loading" ? "failed" : s));
    }, 10000);
    return () => {
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
      clearTimeout(timer);
    };
  }, [url]);

  return (
    <div className={"spline-wrap " + className}>
      {status !== "failed" && (
        <spline-viewer
          ref={ref}
          url={url}
          loading-anim-type="none"
          events-target="local"
          style={{ opacity: status === "loaded" ? 1 : 0, transition: "opacity .6s ease" }}
        ></spline-viewer>
      )}
      {status === "loading" && (
        <div className="spline-loader">
          <span className="ring"></span>{label}
        </div>
      )}
      {status === "failed" && <SchematicFallback />}
    </div>
  );
}

// Stylish 3D-feel fallback — animated bolt schematic
function SchematicFallback() {
  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "grid", placeItems: "center",
      background:
        "radial-gradient(circle at 50% 50%, rgba(250,204,21,0.10), transparent 60%), #050504",
      overflow: "hidden",
    }}>
      <svg width="90%" height="90%" viewBox="-200 -200 400 400" style={{ maxWidth: 520, maxHeight: 520 }}>
        <defs>
          <linearGradient id="boltGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047"/>
            <stop offset="100%" stopColor="#f59e0b"/>
          </linearGradient>
        </defs>
        <g opacity="0.25" fill="#facc15">
          {Array.from({ length: 7 }).map((_, i) =>
            Array.from({ length: 7 }).map((__, j) => (
              <circle key={i + "-" + j} cx={-150 + i * 50} cy={-150 + j * 50} r="1.2" />
            ))
          )}
        </g>
        <g style={{ transformOrigin: "0 0", animation: "spin 22s linear infinite" }}>
          <circle cx="0" cy="0" r="170" fill="none" stroke="#2a2a26" strokeWidth="1" strokeDasharray="2 6" />
          <circle cx="170" cy="0" r="3" fill="#facc15" />
        </g>
        <g style={{ transformOrigin: "0 0", animation: "spin 14s linear infinite reverse" }}>
          <circle cx="0" cy="0" r="130" fill="none" stroke="#3a3a34" strokeWidth="1" />
          <circle cx="-130" cy="0" r="2" fill="#facc15" />
          <circle cx="0" cy="-130" r="2" fill="#facc15" />
        </g>
        <g style={{ animation: "boltpulse 2.4s ease-in-out infinite", transformOrigin: "center" }}>
          <polygon points="-12,-60 28,-10 6,-10 14,60 -28,8 -6,8"
            fill="url(#boltGrad)"
            style={{ filter: "drop-shadow(0 0 14px rgba(250,204,21,0.55))" }} />
        </g>
        {[[-170,-170],[170,-170],[-170,170],[170,170]].map(([x,y],i)=>(
          <g key={i} stroke="#facc15" strokeWidth="1.5" opacity="0.65">
            <line x1={x} y1={y} x2={x + (x<0?14:-14)} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + (y<0?14:-14)} />
          </g>
        ))}
      </svg>
      <div style={{
        position: "absolute", bottom: 18, left: 0, right: 0,
        textAlign: "center", color: "var(--muted)",
        fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase",
      }}>
        Schematic · Mauli Electrical
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Top status bar
// ─────────────────────────────────────────────────────────────────────
function StatusBar() {
  const time = useAdelaideTime();
  return (
    <div style={{
      borderBottom: "1px solid var(--line)",
      background: "#0e0e0c",
      fontFamily: "var(--mono)",
      fontSize: 11,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      color: "var(--muted)",
    }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px var(--pad-x)", gap: 24, flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--fg-2)" }}>
            <span style={{
              width: 7, height: 7, borderRadius: "50%", background: "var(--ok)",
              boxShadow: "0 0 10px var(--ok)", display: "inline-block",
            }}></span>
            On call · accepting jobs
          </span>
          <span className="sep" style={{ opacity: 0.4 }}>·</span>
          <span>Adelaide, SA</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span>{time} ACDT</span>
          <span style={{ opacity: 0.4 }}>·</span>
          <span>Lic. ABN&nbsp;12&nbsp;345&nbsp;678&nbsp;901</span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Nav
// ─────────────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 34, height: 34,
        background: "var(--accent)",
        display: "grid", placeItems: "center",
        color: "#0a0a09",
      }}>
        <IconBolt size={18} stroke="#0a0a09" strokeWidth={2.4} />
      </div>
      <div style={{ lineHeight: 1 }}>
        <div className="display" style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.01em" }}>
          MAULI
        </div>
        <div className="tag" style={{ fontSize: 9.5, marginTop: 3 }}>Electrical · Adelaide</div>
      </div>
    </div>
  );
}

function Nav() {
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "20px var(--pad-x)", borderBottom: "1px solid var(--line)",
      position: "sticky", top: 0, zIndex: 50,
      background: "rgba(10,10,9,0.78)",
      backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
    }}>
      <Logo />
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {["Services", "Estimates", "About", "Contact"].map((l) => (
          <a key={l} href={"#" + (l === "Estimates" ? "pricing" : l.toLowerCase())} style={{
            fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.08em",
            textTransform: "uppercase", color: "var(--fg-2)",
          }}>{l}</a>
        ))}
        <a href={"tel:" + PHONE_TEL} className="btn btn-primary" style={{ padding: "10px 16px", fontSize: 13 }}>
          <IconPhone size={14} stroke="#0a0a09" strokeWidth={2} />
          {PHONE}
        </a>
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Hero
// ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="grid-bg" style={{
      position: "relative",
      display: "grid",
      gridTemplateColumns: "1.05fr 1fr",
      minHeight: "min(82vh, 760px)",
      borderBottom: "1px solid var(--line)",
    }}>
      {/* LEFT */}
      <div style={{
        padding: "var(--pad-section) var(--pad-x)",
        display: "flex", flexDirection: "column", justifyContent: "center", gap: 32,
        borderRight: "1px solid var(--line)",
        position: "relative", zIndex: 2,
        background: "linear-gradient(180deg, transparent 0%, rgba(10,10,9,0.6) 70%, var(--bg) 100%)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="tag">[ 01 / Hero ]</span>
          <span style={{ flex: 1, height: 1, background: "var(--line)" }}></span>
          <span className="tag" style={{ color: "var(--accent)" }}>● Available now</span>
        </div>

        <h1 className="display" style={{
          fontSize: "clamp(54px, 7.5vw, 112px)",
          margin: 0,
          textWrap: "balance",
        }}>
          Power that<br/>
          just <em style={{
            fontStyle: "normal",
            background: "linear-gradient(180deg, var(--accent) 0%, #f59e0b 100%)",
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
            position: "relative",
          }}>works
          <span style={{
            position: "absolute", left: 0, right: 0, bottom: "-6px",
            height: 4, background: "var(--accent)", opacity: 0.25,
          }}></span>
          </em>.<br/>
          At your door.
        </h1>

        <p style={{
          color: "var(--fg-2)", fontSize: 18, maxWidth: 520, margin: 0, lineHeight: 1.55,
        }}>
          Licensed freelance electrician serving Adelaide homes and businesses.
          Emergency call-outs, wiring, switchboards, lighting, and everything
          in between — fixed right, billed fair.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a href={"tel:" + PHONE_TEL} className="btn btn-primary">
            <IconPhone size={15} stroke="#0a0a09" strokeWidth={2.2} />
            Call {PHONE}
          </a>
          <a href="#contact" className="btn btn-ghost">
            Request a quote
            <IconArrow size={15} />
          </a>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0,
          borderTop: "1px solid var(--line)", paddingTop: 24, marginTop: 8,
        }}>
          {[
            ["12+", "Years on the tools"],
            ["1,400+", "Adelaide jobs done"],
            ["< 60 min", "Avg. response time"],
          ].map(([n, l]) => (
            <div key={l} style={{ paddingRight: 16 }}>
              <div className="display" style={{ fontSize: 28, fontWeight: 700 }}>{n}</div>
              <div className="tag" style={{ marginTop: 6 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — Spline */}
      <div style={{ position: "relative", background: "#050504", overflow: "hidden" }}>
        {/* corner ticks */}
        <div style={cornerTick("tl")}></div>
        <div style={cornerTick("tr")}></div>
        <div style={cornerTick("bl")}></div>
        <div style={cornerTick("br")}></div>

        <div style={{ position: "absolute", inset: 0 }}>
          <SplineScene />
        </div>

        {/* HUD overlays */}
        <div style={{
          position: "absolute", top: 20, left: 20, right: 20,
          display: "flex", justifyContent: "space-between",
          fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "var(--muted)", pointerEvents: "none",
        }}>
          <span>SCENE · 01</span>
          <span style={{ color: "var(--accent)" }}>● LIVE</span>
        </div>
        <div style={{
          position: "absolute", bottom: 24, left: 20,
          fontFamily: "var(--mono)", fontSize: 10.5, letterSpacing: "0.14em",
          textTransform: "uppercase", color: "var(--muted)", pointerEvents: "none",
        }}>
          Drag to interact ↗
        </div>
      </div>
    </section>
  );
}
function cornerTick(pos) {
  const base = {
    position: "absolute", width: 18, height: 18, zIndex: 3,
    borderColor: "var(--accent)", pointerEvents: "none", opacity: 0.7,
  };
  const offset = 14;
  if (pos === "tl") return { ...base, top: offset, left: offset, borderTop: "1.5px solid", borderLeft: "1.5px solid" };
  if (pos === "tr") return { ...base, top: offset, right: offset, borderTop: "1.5px solid", borderRight: "1.5px solid" };
  if (pos === "bl") return { ...base, bottom: offset, left: offset, borderBottom: "1.5px solid", borderLeft: "1.5px solid" };
  if (pos === "br") return { ...base, bottom: offset, right: offset, borderBottom: "1.5px solid", borderRight: "1.5px solid" };
}

// ─────────────────────────────────────────────────────────────────────
// Marquee
// ─────────────────────────────────────────────────────────────────────
function Marquee() {
  const items = [
    "Emergency call-outs", "Switchboard upgrades", "Residential wiring",
    "Appliance installation", "Lighting design", "Power fault diagnosis",
    "Safety inspections", "Smoke alarms", "EV chargers", "Solar tie-ins",
  ];
  const row = (
    <div className="marquee-track">
      {items.concat(items).map((s, i) => (
        <span key={i} className="marquee-item">
          {s}<span className="dot"></span>
        </span>
      ))}
    </div>
  );
  return <div className="marquee">{row}{row}</div>;
}

// ─────────────────────────────────────────────────────────────────────
// Services
// ─────────────────────────────────────────────────────────────────────
const SERVICES = [
  { n: "01", title: "Emergency call-outs", icon: IconAlert,
    body: "Blown fuse, dead power, sparks. Day or night, 7 days." },
  { n: "02", title: "Residential wiring", icon: IconHouse,
    body: "New builds, renovations, rewires — to AS/NZS 3000 standard." },
  { n: "03", title: "Switchboard repairs", icon: IconChip,
    body: "Upgrades, RCD/safety switch installs, fault rectification." },
  { n: "04", title: "Appliance installation", icon: IconPlug,
    body: "Ovens, cooktops, hot water, ducted heating — hardwired correctly." },
  { n: "05", title: "Lighting setup", icon: IconLight,
    body: "Indoor, outdoor, LED retrofits, downlights and smart dimmers." },
  { n: "06", title: "Power fault diagnosis", icon: IconWrench,
    body: "Tripping circuits, flickering lights — found and fixed properly." },
];

function Services() {
  return (
    <section id="services" style={{
      padding: "var(--pad-section) var(--pad-x)",
      borderBottom: "1px solid var(--line)",
    }}>
      <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 24, marginBottom: 48, flexWrap: "wrap" }}>
        <div>
          <span className="tag">[ 02 / Services ]</span>
          <h2 className="display" style={{ fontSize: "clamp(44px, 6vw, 84px)", margin: "16px 0 0" }}>
            What I fix.<br/>
            <span style={{ color: "var(--muted)" }}>What I install.</span>
          </h2>
        </div>
        <p style={{ maxWidth: 360, color: "var(--fg-2)", margin: 0 }}>
          Every job is quoted up-front. No hidden call-out fees, no surprises.
          Compliant work, written off and certified.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 0,
        border: "1px solid var(--line)",
        borderRight: 0, borderBottom: 0,
      }}>
        {SERVICES.map(({ n, title, body, icon: Ico }) => (
          <article key={n} className="svc" style={{
            borderRight: "1px solid var(--line)",
            borderBottom: "1px solid var(--line)",
            borderLeft: 0, borderTop: 0,
          }}>
            <span className="ind"></span>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="num">_{n}</span>
                <Ico size={20} stroke="var(--accent)" />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginTop: 28, paddingTop: 16, borderTop: "1px dashed var(--line)",
            }}>
              <span className="tag" style={{ color: "var(--fg-2)" }}>Book this</span>
              <IconArrow size={16} stroke="var(--accent)" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Emergency 24/7 banner
// ─────────────────────────────────────────────────────────────────────
function Emergency() {
  return (
    <section style={{ borderBottom: "1px solid var(--line)" }}>
      <div className="hazard"></div>
      <div style={{
        background: "#180b0b",
        padding: "calc(var(--pad-section) * 0.55) var(--pad-x)",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(circle at 30% 50%, rgba(239,68,68,0.18), transparent 60%)",
          pointerEvents: "none",
        }}></div>

        <div style={{
          display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 48,
          alignItems: "center", position: "relative", zIndex: 1, flexWrap: "wrap",
        }}>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            padding: "20px 22px", border: "1.5px solid var(--danger)",
            background: "rgba(239,68,68,0.08)",
          }}>
            <IconAlert size={28} stroke="var(--danger)" strokeWidth={2} />
            <span className="mono" style={{
              fontSize: 10, color: "var(--danger)", letterSpacing: "0.18em",
            }}>24 / 7</span>
          </div>

          <div>
            <span className="tag" style={{ color: "var(--danger)" }}>● Emergency line</span>
            <h2 className="display" style={{
              fontSize: "clamp(36px, 4.6vw, 64px)", margin: "10px 0 6px",
            }}>
              Sparks, smoke, total blackout?<br/>
              <span style={{ color: "var(--fg-2)" }}>Call me first. I'll already be on the way.</span>
            </h2>
            <p style={{ color: "var(--muted)", margin: 0, fontSize: 14.5 }}>
              Adelaide metro · response within 60 minutes typical · all hours, weekends and public holidays
            </p>
          </div>

          <a href={"tel:" + PHONE_TEL} className="btn" style={{
            background: "var(--danger)", color: "#fff",
            padding: "18px 22px", fontSize: 15,
          }}>
            <IconPhone size={16} stroke="#fff" strokeWidth={2.2} />
            {PHONE}
          </a>
        </div>
      </div>
      <div className="hazard"></div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────
// About / credentials
// ─────────────────────────────────────────────────────────────────────
function About() {
  return (
    <section id="about" style={{
      padding: "var(--pad-section) var(--pad-x)",
      borderBottom: "1px solid var(--line)",
      display: "grid",
      gridTemplateColumns: "1fr 1.1fr",
      gap: 80,
    }}>
      {/* Left — typographic credentials panel */}
      <div style={{
        position: "relative",
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        minHeight: 540,
        padding: 36,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        overflow: "hidden",
      }}>
        {/* faint grid */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(250,204,21,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,204,21,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}></div>

        {/* corner ticks */}
        <div style={cornerTick("tl")}></div>
        <div style={cornerTick("tr")}></div>
        <div style={cornerTick("bl")}></div>
        <div style={cornerTick("br")}></div>

        <div style={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
          <span className="tag">_credentials.txt</span>
          <span className="tag">REV · 12</span>
        </div>

        <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 24 }}>
          <div className="display" style={{
            fontSize: "clamp(140px, 18vw, 240px)",
            fontWeight: 700, lineHeight: 0.82, letterSpacing: "-0.04em",
            background: "linear-gradient(180deg, var(--accent) 0%, #f59e0b 100%)",
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          }}>
            12
          </div>
          <div style={{ paddingBottom: 14 }}>
            <div className="display" style={{ fontSize: 22, fontWeight: 600 }}>years</div>
            <div className="tag" style={{ marginTop: 4 }}>on the tools</div>
          </div>
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            ["// jobs.complete", "1,400+"],
            ["// avg.response", "< 60 min"],
            ["// repeat.clients", "62%"],
            ["// callbacks", "0.4%"],
          ].map(([k, v]) => (
            <div key={k} style={{
              display: "flex", justifyContent: "space-between", alignItems: "baseline",
              paddingBottom: 12, borderBottom: "1px dashed var(--line-2)",
            }}>
              <span className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{k}</span>
              <span className="display" style={{ fontSize: 22, fontWeight: 600, color: "var(--fg)" }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{
          position: "relative",
          display: "flex", alignItems: "center", gap: 12,
          padding: "14px 16px",
          background: "var(--accent)", color: "#0a0a09",
        }}>
          <IconShield size={20} stroke="#0a0a09" strokeWidth={2.2} />
          <div style={{ lineHeight: 1.15 }}>
            <div className="display" style={{ fontSize: 14, fontWeight: 700 }}>Fully licensed · Insured</div>
            <div className="mono" style={{ fontSize: 10.5, opacity: 0.7, marginTop: 2 }}>
              SA Lic. PGE 217845 · $20M PL
            </div>
          </div>
        </div>
      </div>

      {/* Right — copy + credentials */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 28 }}>
        <span className="tag">[ 03 / About ]</span>
        <h2 className="display" style={{ fontSize: "clamp(40px, 5vw, 72px)", margin: 0 }}>
          One electrician.<br/>
          Twelve years.<br/>
          <span style={{ color: "var(--accent)" }}>Zero shortcuts.</span>
        </h2>
        <p style={{ color: "var(--fg-2)", fontSize: 17, maxWidth: 560, margin: 0 }}>
          I'm Mauli — a freelance A-grade electrician based in Adelaide.
          I do every job myself, from first call to clean-up. Every fix is
          done to AS/NZS&nbsp;3000 standard and comes with a written certificate
          of compliance. No apprentices left on site, no rotating crews.
        </p>

        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0,
          border: "1px solid var(--line)",
        }}>
          {[
            ["A-Grade", "Restricted Electrical Licence"],
            ["$20M", "Public liability insured"],
            ["AS/NZS 3000", "Wiring rules compliant"],
            ["CoEC", "Certificate on every job"],
          ].map(([k, v], i) => (
            <div key={k} style={{
              padding: "20px 22px",
              borderRight: i % 2 === 0 ? "1px solid var(--line)" : "none",
              borderBottom: i < 2 ? "1px solid var(--line)" : "none",
            }}>
              <div className="display" style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>{k}</div>
              <div className="tag" style={{ marginTop: 6 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{
          display: "flex", alignItems: "center", gap: 16, paddingTop: 12,
        }}>
          {[1,2,3,4,5].map((i) => <IconStar key={i} size={16} stroke="var(--accent)" strokeWidth={2} />)}
          <span style={{ color: "var(--fg-2)", fontSize: 14 }}>
            <strong style={{ color: "var(--fg)" }}>4.9 / 5</strong> across 180+ verified reviews
          </span>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Quote / Estimate section — no pricing, just process + CTA
// ─────────────────────────────────────────────────────────────────────
const QUOTE_STEPS = [
  {
    n: "01",
    title: "Tell me about the job",
    body: "Send a few sentences and a photo if you have one. I'll know what's needed in 60 seconds.",
  },
  {
    n: "02",
    title: "Quick callback",
    body: "I ring you back — usually within 15 minutes — to lock in scope and ask the right questions.",
  },
  {
    n: "03",
    title: "Fixed-price quote",
    body: "You get a written quote in plain English. No call-out fee for the quote, no obligation to proceed.",
  },
  {
    n: "04",
    title: "Booked & done",
    body: "Pick a time that suits. I show up on time, do the work, leave it clean, hand you the compliance certificate.",
  },
];

function Quote() {
  return (
    <section id="pricing" style={{
      padding: "var(--pad-section) var(--pad-x)",
      borderBottom: "1px solid var(--line)",
      position: "relative",
    }}>
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 64, alignItems: "start",
      }}>
        <div style={{ position: "sticky", top: 96 }}>
          <span className="tag">[ 04 / Estimates ]</span>
          <h2 className="display" style={{ fontSize: "clamp(40px, 5vw, 72px)", margin: "16px 0 24px" }}>
            Free,<br/>
            fixed-price<br/>
            <span style={{ color: "var(--accent)" }}>quotes.</span>
          </h2>
          <p style={{ color: "var(--fg-2)", margin: 0, maxWidth: 360, fontSize: 17 }}>
            Every job is quoted up-front, in writing, in plain English.
            No call-out fee just to look at it. No hidden surprises after
            I start.
          </p>

          <div style={{
            marginTop: 28, display: "flex", flexDirection: "column", gap: 12,
            paddingTop: 24, borderTop: "1px solid var(--line)",
          }}>
            {[
              "No fee to quote — ever",
              "Fixed price, written in plain English",
              "Materials at trade cost, listed line-by-line",
              "Same-day quote for most jobs",
            ].map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <IconCheck size={16} stroke="var(--accent)" strokeWidth={2.4} />
                <span style={{ color: "var(--fg-2)", fontSize: 14.5 }}>{s}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
            <a href="#contact" className="btn btn-primary">
              Request your quote
              <IconArrow size={15} stroke="#0a0a09" strokeWidth={2.2} />
            </a>
            <a href={"tel:" + PHONE_TEL} className="btn btn-ghost">
              <IconPhone size={14} />
              Or just call
            </a>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {QUOTE_STEPS.map((s, i) => (
            <div key={s.n} style={{
              display: "grid",
              gridTemplateColumns: "100px 1fr auto",
              gap: 24,
              padding: "32px 0",
              borderBottom: i < QUOTE_STEPS.length - 1 ? "1px solid var(--line)" : "none",
              alignItems: "start",
              transition: "padding-left .25s ease",
              cursor: "default",
            }}
              onMouseEnter={(e) => e.currentTarget.style.paddingLeft = "12px"}
              onMouseLeave={(e) => e.currentTarget.style.paddingLeft = "0"}
            >
              <div className="display" style={{
                fontSize: 60, fontWeight: 700, lineHeight: 0.9,
                color: "var(--line-2)", letterSpacing: "-0.04em",
              }}>
                {s.n}
              </div>
              <div>
                <h3 className="display" style={{
                  fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: "-0.01em",
                }}>
                  {s.title}
                </h3>
                <p style={{ color: "var(--fg-2)", marginTop: 8, marginBottom: 0, maxWidth: "54ch", fontSize: 15.5 }}>
                  {s.body}
                </p>
              </div>
              <div style={{
                width: 36, height: 36,
                border: "1px solid var(--line-2)",
                display: "grid", placeItems: "center",
                color: "var(--muted)",
                fontFamily: "var(--mono)", fontSize: 14,
              }}>
                ↘
              </div>
            </div>
          ))}

          <div style={{
            marginTop: 32, padding: 28,
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap",
          }}>
            <div>
              <div className="tag" style={{ color: "var(--accent)" }}>● Currently accepting bookings</div>
              <div className="display" style={{ fontSize: 20, fontWeight: 600, marginTop: 8 }}>
                Most quotes are sent back the same day.
              </div>
            </div>
            <a href="#contact" className="btn btn-primary">
              Start your quote
              <IconArrow size={15} stroke="#0a0a09" strokeWidth={2.2} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Feature card — the Spline integration block from the prompt, redesigned
// ─────────────────────────────────────────────────────────────────────
function FeatureSpline() {
  return (
    <section style={{
      padding: "var(--pad-section) var(--pad-x)",
      borderBottom: "1px solid var(--line)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginBottom: 40, gap: 24, flexWrap: "wrap" }}>
        <div>
          <span className="tag">[ 05 / Visualise ]</span>
          <h2 className="display" style={{ fontSize: "clamp(40px, 5vw, 72px)", margin: "16px 0 0", maxWidth: "20ch" }}>
            See your job before<br/>
            I lift a screwdriver.
          </h2>
        </div>
        <p style={{ maxWidth: 360, color: "var(--fg-2)", margin: 0 }}>
          Drag the model. Every quote includes a quick walkthrough of what's
          being installed — switches, runs, points — so you know exactly
          where every cable lives.
        </p>
      </div>

      {/* The card */}
      <div style={{
        position: "relative",
        background: "rgba(0,0,0,0.96)",
        border: "1px solid var(--line-2)",
        borderRadius: 8,
        overflow: "hidden",
        height: 540,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
      }}>
        {/* spotlight */}
        <svg
          style={{
            position: "absolute", top: "-20%", left: "20%",
            width: "138%", height: "169%",
            opacity: 0.55, pointerEvents: "none", zIndex: 1,
            animation: "spot 7s ease-in-out infinite alternate",
          }}
          viewBox="0 0 3787 2842" fill="none"
        >
          <g filter="url(#splineblur)">
            <ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501"
              transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
              fill="#facc15" fillOpacity="0.21" />
          </g>
          <defs>
            <filter id="splineblur" x="0" y="0" width="3787" height="2842" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="151" />
            </filter>
          </defs>
        </svg>

        <div style={{
          padding: 44, position: "relative", zIndex: 10,
          display: "flex", flexDirection: "column", justifyContent: "center", gap: 18,
        }}>
          <span className="tag" style={{ color: "var(--accent)" }}>● Interactive 3D</span>
          <h3 className="display" style={{
            fontSize: "clamp(36px, 4.4vw, 56px)", margin: 0,
            background: "linear-gradient(180deg, #fafaf1 0%, #888880 100%)",
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          }}>
            Plan it.<br/>Touch it.<br/>Approve it.
          </h3>
          <p style={{ color: "#c4c4be", margin: 0, maxWidth: "44ch" }}>
            Bring your wiring plan to life. A live 3D scene of the work
            you're booking — captures attention, eliminates surprises,
            and makes sign-off easy.
          </p>
          <div style={{
            display: "flex", flexDirection: "column", gap: 10, marginTop: 8,
          }}>
            {[
              "Walk-through every install point",
              "Click parts to see exact specs",
              "Share with renters or strata in one link",
            ].map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, color: "#d4d4ce" }}>
                <IconCheck size={16} stroke="var(--accent)" strokeWidth={2.4} />
                <span style={{ fontSize: 15 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 5 }}>
          <SplineScene label="Booting scene" />
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Contact
// ─────────────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({
    name: "", phone: "", suburb: "", service: "emergency", urgency: "today", notes: "",
  });
  const [sent, setSent] = useState(false);
  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section id="contact" style={{
      padding: "var(--pad-section) var(--pad-x)",
      borderBottom: "1px solid var(--line)",
      display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 80,
    }}>
      <div>
        <span className="tag">[ 06 / Contact ]</span>
        <h2 className="display" style={{ fontSize: "clamp(40px, 5vw, 72px)", margin: "16px 0 24px" }}>
          Got a<br/>job?<br/>
          <span style={{ color: "var(--accent)" }}>Let's go.</span>
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <ContactRow icon={IconPhone} label="Direct line">
            <a href={"tel:" + PHONE_TEL} style={{ color: "var(--accent)" }}>{PHONE}</a>
          </ContactRow>
          <ContactRow icon={IconClock} label="Hours">
            Mon–Fri 7am – 6pm<br/>
            Sat–Sun on-call · After-hours from 6pm
          </ContactRow>
          <ContactRow icon={IconHouse} label="Service area">
            Adelaide metro · Inner suburbs same-day<br/>
            Outer suburbs & Hills by booking
          </ContactRow>
          <ContactRow icon={IconShield} label="Licence">
            SA PGE 217845 · ABN 12 345 678 901<br/>
            $20M Public liability
          </ContactRow>
        </div>
      </div>

      <div style={{
        border: "1px solid var(--line)",
        background: "var(--bg-2)",
        padding: 44,
        position: "relative",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <span className="tag">[ form.request_quote ]</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--accent)" }}>
            ● typically replies in &lt; 15 min
          </span>
        </div>

        {sent ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "40px 0" }}>
            <IconCheck size={36} stroke="var(--accent)" strokeWidth={2.4} />
            <div className="display" style={{ fontSize: 32 }}>Got it. I'll call you back shortly.</div>
            <p style={{ color: "var(--muted)", margin: 0 }}>
              If it's an emergency, please call <a href={"tel:"+PHONE_TEL} style={{ color: "var(--accent)" }}>{PHONE}</a> directly.
            </p>
            <button className="btn btn-ghost" onClick={() => setSent(false)} style={{ alignSelf: "start" }}>
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>01 Your name</label>
              <input value={form.name} onChange={update("name")} placeholder="John Smith" required />
            </div>
            <div className="field">
              <label>02 Phone</label>
              <input value={form.phone} onChange={update("phone")} placeholder="04xx xxx xxx" required />
            </div>
            <div className="field">
              <label>03 Suburb</label>
              <input value={form.suburb} onChange={update("suburb")} placeholder="Norwood, SA" required />
            </div>
            <div className="field">
              <label>04 Service</label>
              <select value={form.service} onChange={update("service")}>
                <option value="emergency">Emergency call-out</option>
                <option value="wiring">Residential wiring</option>
                <option value="switchboard">Switchboard repair / upgrade</option>
                <option value="appliance">Appliance install</option>
                <option value="lighting">Lighting setup</option>
                <option value="diagnosis">Power fault diagnosis</option>
                <option value="other">Something else</option>
              </select>
            </div>
            <div className="field">
              <label>05 Urgency</label>
              <select value={form.urgency} onChange={update("urgency")}>
                <option value="now">Right now — sparks/blackout</option>
                <option value="today">Today if possible</option>
                <option value="week">This week</option>
                <option value="planning">Just planning ahead</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>06 What's going on</label>
              <textarea value={form.notes} onChange={update("notes")}
                placeholder="e.g. Half the kitchen has no power after the kettle tripped the safety switch." />
            </div>
            <div style={{
              gridColumn: "1 / -1",
              display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8,
              flexWrap: "wrap", gap: 12,
            }}>
              <span style={{ color: "var(--muted)", fontSize: 13 }}>
                Press <span className="kbd">Enter ↵</span> to send · No spam, ever.
              </span>
              <button type="submit" className="btn btn-primary">
                Send request <IconArrow size={15} stroke="#0a0a09" strokeWidth={2.2} />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function ContactRow({ icon: Ico, label, children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 18, alignItems: "start" }}>
      <div style={{
        width: 40, height: 40, border: "1px solid var(--line)",
        display: "grid", placeItems: "center", background: "var(--bg-2)",
      }}>
        <Ico size={18} stroke="var(--accent)" />
      </div>
      <div>
        <div className="tag" style={{ marginBottom: 4 }}>{label}</div>
        <div style={{ color: "var(--fg-2)", fontSize: 15, lineHeight: 1.5 }}>{children}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ padding: "var(--pad-section) var(--pad-x) 32px", position: "relative", overflow: "hidden" }}>
      {/* huge wordmark */}
      <div className="display" style={{
        fontSize: "clamp(80px, 18vw, 280px)",
        lineHeight: 0.85,
        letterSpacing: "-0.04em",
        background: "linear-gradient(180deg, var(--fg) 0%, transparent 90%)",
        WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        marginBottom: 48,
        userSelect: "none",
      }}>
        MAULI<br/>
        <span style={{ color: "var(--accent)", WebkitTextFillColor: "var(--accent)" }}>ELECTRICAL.</span>
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48,
        paddingTop: 32, borderTop: "1px solid var(--line)",
      }}>
        <div>
          <Logo />
          <p style={{ color: "var(--muted)", marginTop: 18, maxWidth: 360, fontSize: 14 }}>
            Freelance A-grade electrician serving greater Adelaide. Trusted by
            homeowners, landlords and small businesses across the city.
          </p>
        </div>
        <FooterCol title="Contact" items={[
          [PHONE, "tel:" + PHONE_TEL],
          ["hello@mauli.electric", "mailto:hello@mauli.electric"],
          ["Adelaide, SA 5000", null],
        ]} />
        <FooterCol title="Hours" items={[
          ["Mon–Fri 7am – 6pm", null],
          ["Sat–Sun on call", null],
          ["24/7 emergency line", null],
        ]} />
        <FooterCol title="Compliance" items={[
          ["SA Lic. PGE 217845", null],
          ["ABN 12 345 678 901", null],
          ["AS/NZS 3000 certified", null],
        ]} />
      </div>

      <div style={{
        marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--line)",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
        color: "var(--dim)", fontFamily: "var(--mono)", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase",
      }}>
        <span>© 2026 Mauli Electrical — Adelaide, SA</span>
        <span>v.2.6.1 · all systems nominal</span>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }) {
  return (
    <div>
      <div className="tag" style={{ marginBottom: 14 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map(([label, href], i) => (
          href ? (
            <a key={i} href={href} style={{ color: "var(--fg-2)", fontSize: 14 }}>{label}</a>
          ) : (
            <span key={i} style={{ color: "var(--fg-2)", fontSize: 14 }}>{label}</span>
          )
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Sticky call FAB
// ─────────────────────────────────────────────────────────────────────
function CallFab() {
  return (
    <a className="call-fab" href={"tel:" + PHONE_TEL}>
      <IconPhone size={16} stroke="#0a0a09" strokeWidth={2.4} />
      Call now · 24/7
    </a>
  );
}

// ─────────────────────────────────────────────────────────────────────
// App + tweaks
// ─────────────────────────────────────────────────────────────────────
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    document.documentElement.dataset.density = t.density;
    document.documentElement.style.setProperty("--accent", t.accent);
  }, [t.density, t.accent]);

  return (
    <div>
      {t.showStatusBar && <StatusBar />}
      <Nav />
      <Hero />
      <Marquee />
      <Services />
      <Emergency />
      <About />
      <Quote />
      <FeatureSpline />
      <Contact />
      <Footer />
      <CallFab />

      <TweaksPanel>
        <TweakSection label="Layout" />
        <TweakRadio
          label="Density"
          value={t.density}
          options={["compact", "regular", "spacious"]}
          onChange={(v) => setTweak("density", v)}
        />
        <TweakToggle
          label="Top status bar"
          value={t.showStatusBar}
          onChange={(v) => setTweak("showStatusBar", v)}
        />
        <TweakSection label="Accent" />
        <TweakColor
          label="Accent color"
          value={t.accent}
          options={["#facc15", "#22d3ee", "#f97316", "#a3e635", "#ef4444"]}
          onChange={(v) => setTweak("accent", v)}
        />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
