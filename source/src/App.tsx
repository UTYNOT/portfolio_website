import HeatCube from "./HeatCube";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { areas, more, profile, projects, skills, type Area, type Project } from "./content";
import { useInView } from "./hooks";

type Fig = { src: string; caption: string };

function useSeen<T extends Element>(margin = "-60px") {
  const [ref, inView] = useInView<T>(margin);
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (inView) setSeen(true); }, [inView]);
  return [ref, seen] as const;
}

// Words rise into place one after another when the line scrolls into view.
function Words({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const [ref, on] = useSeen<HTMLSpanElement>("-30px");
  return (
    <span ref={ref} className={`words ${on ? "on" : ""} ${className ?? ""}`}>
      {text.split(" ").map((w, k) => <span key={k} className="w"><i style={{ transitionDelay: `${delay + k * 50}ms` }}>{w}</i></span>)}
    </span>
  );
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={`reveal ${on ? "on" : ""} ${className}`}>{children}</div>;
}

function Loader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 420);
      setN(Math.round(100 * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => { setDone(true); onDone(); }, 80);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return (
    <div className={`loader ${done ? "done" : ""}`} aria-hidden>
      <span className="l-name">TONY TU</span>
      <span className="l-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></span>
      <span className="l-n">{String(n).padStart(3, "0")}</span>
    </div>
  );
}

function Top({ area, hidden }: { area: Area | null; hidden: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [down, setDown] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const f = () => {
      setScrolled(window.scrollY > 80);
      setDown(window.scrollY > 200 && window.scrollY > last.current);
      last.current = window.scrollY;
      setProgress(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`top ${scrolled ? "scrolled" : ""} ${down ? "down" : ""}`} inert={hidden ? true : undefined}>
      <a className="wordmark" href="#/">Tony Tu</a>
      <nav aria-label="Work areas">
        {areas.map((a, k) => <a key={a.id} href={`#/area/${a.id}`} aria-current={area === a.id ? "page" : undefined}><span>0{k + 1}</span><b>{a.title}</b><u>{a.title.split(" ")[0]}</u></a>)}
      </nav>
      <a className="btn solid" href={`mailto:${profile.email}`}>Email me</a>
      <i className="progress" style={{ transform: `scaleX(${progress})` }} />
    </header>
  );
}

// Hero: the name, very large, over a drifting grid with a soft light that follows the cursor.

// Things in the workshop picture you can click. Positions are fractions of the picture.
const spots: { x: number; y: number; label: string; sub: string; to: string }[] = [
  { x: 0.49, y: 0.6, label: "Thermocouple array", sub: "16 sensors tested", to: "/heat" },
  { x: 0.67, y: 0.7, label: "RoboCup robot", sub: "8th of 40 teams", to: "/robocup" },
  { x: 0.475, y: 0.37, label: "UR5 coffee robot", sub: "About 70% ran on the real arm", to: "/ur5" },
  { x: 0.89, y: 0.42, label: "AI and software", sub: "5 projects", to: "/area/ai" },
  { x: 0.74, y: 0.4, label: "Electrical and embedded", sub: "6 projects", to: "/area/embedded" },
];

function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroll = () => el.style.setProperty("--sy", String(Math.min(1, window.scrollY / window.innerHeight)));
    // Letters of the name light up and lift as the cursor passes over them; the picture leans with the cursor.
    const ltrs = Array.from(el.querySelectorAll<HTMLElement>(".ltr"));
    const move = (e: PointerEvent) => {
      for (const l of ltrs) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        l.style.setProperty("--p", String(Math.max(0, 1 - d / (r.height * 0.9)).toFixed(3)));
      }
      if (!still) { el.style.setProperty("--px", String((e.clientX / innerWidth - 0.5).toFixed(3))); el.style.setProperty("--py", String((e.clientY / innerHeight - 0.5).toFixed(3))); }
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("scroll", scroll); window.removeEventListener("pointermove", move); };
  }, []);
  return (
    <section className={`hero scene ${ready ? "on" : ""}`} id="top" ref={ref}>
      <div className="scene-wrap">
        <div className="scene-pic">
          <img src="images/k-scene.jpg" alt="Pixel art of a workshop at night with a black sensor box and a small robot on the bench" />
          <video className="scene-vid" src="images/k-scene.mp4" poster="images/k-scene.jpg" muted loop autoPlay playsInline aria-hidden />
          {spots.map((s) => (
            <a key={s.to} className="spot" href={`#${s.to}`} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}>
              <i /><span><b>{s.label}</b>{s.sub}</span>
            </a>
          ))}
        </div>
      </div>
      <div className="hero-top">
        <span>Mechatronics engineer</span>
        <span>BE (Hons) 2026</span>
      </div>
      <h1 aria-label="Tony Tu">
        <span className="line"><i>{"TONY".split("").map((ch, n) => <b key={n} className="ltr">{ch}</b>)}</i></span>
        <span className="line out"><i style={{ transitionDelay: "120ms" }}>{"TU".split("").map((ch, n) => <b key={n} className="ltr">{ch}</b>)}</i></span>
      </h1>
      <div className="hero-low">
        <div className="hero-say">
          <p>{profile.line}</p>
          <div className="hero-cta">
            <a className="btn solid big" href="#work" onClick={(e) => { e.preventDefault(); document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }); }}>See my work ↓</a>
            <a className="btn big" href={`mailto:${profile.email}`}>Email me</a>
          </div>
          <span className="hero-hint">Or pick a blue dot on the bench</span>
        </div>
      </div>
    </section>
  );
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  return <div className="lightbox" role="dialog" aria-modal="true" aria-label="Enlarged picture" onClick={onClose}><button className="btn lb-x" onClick={onClose} autoFocus>Close ×</button><img src={src} alt={alt} /></div>;
}

function ProjectView({ p, locked, onClose, onGo, onZoom }: { p: Project; locked: boolean; onClose: () => void; onGo: (d: number) => void; onZoom: (s: string, alt?: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (locked) return; if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") onGo(1); if (e.key === "ArrowLeft") onGo(-1); };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose, onGo, locked]);
  useEffect(() => { ref.current?.scrollTo(0, 0); ref.current?.focus({ preventScroll: true }); }, [p.id]);
  return (
    <div className="pv" ref={ref} key={p.id} role="dialog" aria-modal="true" aria-label={p.title} tabIndex={-1}>
      <div className="pv-bar">
        <button className="btn" onClick={onClose}>← Back</button>
        <span className="pv-crumb"><a href="#/">Home</a> / <a href={`#/area/${p.area}`}>{areas.find((x) => x.id === p.area)?.title}</a> / <b>{p.title}</b></span>
        <span className="pv-count">{p.number} / {String(projects.length).padStart(2, "0")}</span>
        <span className="pv-nav"><button className="btn" onClick={() => onGo(-1)} aria-label="Previous project">←</button><button className="btn" onClick={() => onGo(1)} aria-label="Next project">→</button></span>
      </div>
      <header className="pv-head">
        <div className="work-tags"><span className="ch">{p.tag}</span><span>{p.when}</span></div>
        <div className="pv-headgrid">
          <div>
            <h1><Words text={p.title} /></h1>
            <p className="hook">{p.hook}</p>
            <p className="pv-stack"><span>Stack</span>{p.stack.map((x) => <i key={x}>{x}</i>)}</p>
          </div>
          <dl className="pv-spec">
            <dt>Key result</dt><dd className="pv-stat">{stat[p.id]}</dd>
            <dt>In short</dt><dd>{p.study.result}</dd>
          </dl>
        </div>
      </header>
      <div className="pv-body">
      <div className="pv-media">
        {(() => {
          // Real photos and plots lead. A project with no photo also gets its illustration, clearly labelled, after them.
          const hasPhoto = p.figures?.some((f) => f.src.endsWith(".jpg"));
          const illo = !hasPhoto && projArt[p.id] && p.id !== "assistant" ? [{ src: projArt[p.id], caption: p.area === "ai" ? "Illustration: AI generated pixel art, not a picture of the real system." : "Illustration: AI generated pixel art, not a photo of the build." }] : [];
          const figs = [...(p.figures ?? []), ...illo];
          return <>{(p.flow || !p.figures?.length) && <Sheet p={p} />}{figs.length > 0 && <div className={illo.length && !p.figures?.length ? "illo-only" : ""}><Media figures={figs} onZoom={onZoom} /></div>}{p.id === "heat" && <HeatCube />}</>;
        })()}
      </div>
      <div className="pv-text">
        <section><h2>Problem</h2><p>{p.study.problem}</p></section>
        <section><h2>What I did</h2><ul>{p.study.did.map((d) => <li key={d}>{d}</li>)}</ul></section>
        <section><h2>How it works</h2><p>{p.study.how}</p></section>
      </div>
      </div>
      <div className="pv-ask"><span>Want the details on this one?</span><a className="btn solid big" href={`mailto:${profile.email}?subject=${encodeURIComponent(p.title)}`}>Email me about it</a></div>
      <button className="pv-next" onClick={() => onGo(1)}>
        <span>Next project</span>
        <b><WithArrow text={projects[(projects.indexOf(p) + 1) % projects.length].title} /></b>
      </button>
    </div>
  );
}

// Photos and plots: one large frame that wipes in, with thumbnails to switch.
function Media({ figures, onZoom }: { figures: Fig[]; onZoom: (s: string, alt?: string) => void }) {
  const [i, setI] = useState(0);
  const [ref, on] = useSeen<HTMLDivElement>("-80px");
  const f = figures[i];
  const plot = f.src.endsWith(".png") && !f.src.includes("drum");
  const contain = f.src.includes("drum") || f.src.includes("flowchart");
  const native = /qtech-|heat-view|gesture-live/.test(f.src);
  return (
    <div className={`media ${on ? "on" : ""}`} ref={ref}>
      <button className={`frame ${plot ? "plot" : ""} ${contain ? "contain" : ""} ${native ? "native" : ""}`} onClick={() => onZoom(f.src, f.caption)} aria-label={`Enlarge picture: ${f.caption}`}>
        <img key={f.src} src={f.src} alt="" />
        <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
      </button>
      <div className="media-foot">
        <span className="cap">{figures.length > 1 && <>{i + 1} / {figures.length} · </>}{f.caption} <i className="cap-hint">Select the picture to enlarge it.</i></span>
        {figures.length > 1 && (
          <div className="thumbs">
            {figures.map((g, k) => <button key={g.src} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={g.caption} aria-pressed={k === i}><img src={g.src} alt="" loading="lazy" className={g.src.endsWith(".png") && !/drum|flowchart/.test(g.src) ? "plot" : ""} /></button>)}
          </div>
        )}
      </div>
    </div>
  );
}

// For projects with nothing to photograph. The assistant gets a mock of its answer and approval card
// (made-up data); others get their data flow as a row of numbered boxes.
function Sheet({ p }: { p: Project }) {
  if (p.id === "assistant") {
    return (
      <Reveal className="sheet mock">
        <div className="sheet-head"><span>Illustration with made-up data</span><span>The real screens show customer documents, so this is a mock</span></div>
        <div className="chat">
          <div className="q">Which drawing revision should the test procedure match?</div>
          <div className="a">
            <p>Revision D. The procedure still lists the old connector part number.</p>
            <div className="srcs"><span>drawing_rev_D.pdf · page 2</span><span>procedure.docx · page 4</span></div>
          </div>
          <div className="card">
            <div className="card-h"><span>Proposed change</span><span>procedure.docx · page 4</span></div>
            <p>Connector <del>CN-104</del> <ins>CN-118</ins></p>
            <div className="card-f" aria-hidden="true"><span className="ok">Approve</span><span>Reject</span><em>Nothing is written until an engineer approves</em></div>
          </div>
        </div>
      </Reveal>
    );
  }
  if (!p.flow) return null;
  return (
    <Reveal className="sheet flow">
      <div className="sheet-head"><span>{p.id === "ur5" ? "How a task reaches the arm" : "How the data flows"}</span><span>Step by step</span></div>
      <ol>
        {p.flow.map((d, k) => <li key={d}><b>{String(k + 1).padStart(2, "0")}</b><span>{d}</span></li>)}
      </ol>
    </Reveal>
  );
}

const hasPhotos = (p: Project) => !!p.figures?.some((f) => f.src.endsWith(".jpg"));
const inside = (p: Project) => (p.id === "hand" ? "Screenshot and plot inside" : p.id === "qtech" ? "Screenshots inside" : hasPhotos(p) ? "Photos inside" : p.figures?.length ? "Plots inside" : "");
// Keeps the arrow on the same line as the last word of a title (joined with a non-breaking space).
function WithArrow({ text }: { text: string }) {
  return <>{text}{"\u00a0"}→</>;
}

const stat: Record<string, string> = {
  assistant: "Answers cite file and page", qtech: "Real hardware to cloud dashboard", hand: "93.8% live accuracy", heat: "16 sensors tested, designed for 256",
  steps: "Working step counter, tests in CI", robocup: "8th of 40 teams", pendulum: "LQR kept the pendulum within a few degrees of upright", ur5: "About 70% of the sequence ran on the real arm", snow: "Within about 2 K of COMSOL",
};





// Set this to the portrait file (a file in public/images) and it appears beside the About text.
const portrait = "images/k-me.jpg";

const doorArt: Record<string, string> = { ai: "images/k-door-ai.jpg", embedded: "images/k-door-emb.jpg", robotics: "images/k-door-rob.jpg", mechanical: "images/k-door-mech.jpg" };
const projArt: Record<string, string> = { heat: "images/k-heat.jpg", robocup: "images/k-robot.jpg", ur5: "images/k-ur5.jpg", pendulum: "images/k-pendulum.jpg", steps: "images/k-steps.jpg", hand: "images/k-hand.jpg", qtech: "images/k-qtech.jpg", assistant: "images/k-assistant.jpg", snow: "images/k-snow.jpg" };
const tlArt: Record<string, string> = { "Started a BE (Hons) in Mechatronics": "images/k-uc.jpg", "Part time engineering intern": "images/k-laptop.jpg", "Openfield farm monitoring": "images/k-openfield.jpg", "Lift controller": "images/k-elevator.jpg", "Line following robot sensor board": "images/k-linebot.jpg", "Hackathon LLM extension": "images/k-hackathon.jpg", "Aluminium structure": "images/k-alu.jpg", "Aluminium structure designed to fail at a predicted load": "images/k-alu.jpg", "Go kart current mode controller": "images/k-kart.jpg", "Wacky Racers: a head steered RC car": "images/k-wacky.jpg", "Bearing housing and shaft design": "images/k-shaft.jpg" };

const timeline: { when: string; what: string; note: string; open?: string; to?: string }[] = [
  { when: "2022", what: "Started a BE (Hons) in Mechatronics", note: "University of Canterbury, on the Go Waitaha Canterbury Scholarship." },
  { when: "2024", what: "Lift controller", note: "An Omron PLC program for a lift, with a scheduler that picks people up along the way.", to: "/area/embedded" },
  { when: "2024", what: "Bearing housing and shaft design", note: "Shaft, bearing and housing for a chain driven cage, drawn in SolidWorks.", to: "/area/mechanical" },
  { when: "2025", what: "Aluminium structure", note: "Designed, built and load tested. It failed within 25% of the load we predicted, which was the target.", to: "/area/mechanical" },
  { when: "2025", what: "Snow in the sunshine", note: "A 2D heat solver in Python, checked against COMSOL.", open: "snow" },
  { when: "2025", what: "RoboCup weight collecting robot", note: "Team of three. Placed 8th of 40.", open: "robocup" },
  { when: "Nov 2025", what: "Thermocouple array and 3D heat view", note: "Summer intern at Argus ManuTech. 16 sensors built and tested.", open: "heat" },
  { when: "Feb 2026", what: "Part time engineering intern", note: "Kept working at Argus ManuTech through my final year." },
  { when: "2026", what: "Hand gesture control", note: "Computer vision course. 93.8% accuracy live.", open: "hand" },
  { when: "2026", what: "Fitness Monitor, a step counter", note: "FreeRTOS firmware in C, in a team of three.", open: "steps" },
  { when: "2026", what: "Wacky Racers: a head steered RC car", note: "A hat that steers an RC car when you tilt your head.", to: "/area/embedded" },
  { when: "2026", what: "Balancing an inverted pendulum", note: "LQR and pole placement against the lab rig.", open: "pendulum" },
  { when: "2026", what: "UR5 coffee robot", note: "About 70% of the sequence ran on the real arm.", open: "ur5" },
  { when: "2026", what: "Go kart current mode controller", note: "A UC3843 board that lets the pedal set the motor current.", to: "/area/embedded" },
  { when: "2026", what: "Openfield farm monitoring", note: "Farm sensors on one dashboard. In development.", to: "/area/ai" },
  { when: "2026", what: "Remote telemetry backend for QTech", note: "Honours project, in a team of five.", open: "qtech" },
  { when: "Nov 2026", what: "Offline AI assistant for engineers", note: "My current project at Argus ManuTech.", open: "assistant" },
];

// Scrolling down moves the timeline sideways: the section is tall, its content is pinned,
// and the track slides left by how far through the section you are.
function Timeline() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, tr = track.current; if (!el || !tr) return;
    const f = () => {
      if (matchMedia("(max-width: 900px)").matches) { tr.style.transform = ""; return; }
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      const max = Math.max(0, tr.scrollWidth - el.clientWidth + 140);
      tr.style.transform = `translateX(${-p * max}px)`;
      el.style.setProperty("--fill", String(p));
    };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f);
    return () => { removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, []);
  return (
    <section className="tl" id="timeline" ref={ref} style={{ ["--tlh" as string]: `${timeline.length * 6 + 100}vh` }}>
      <div className="tl-pin">
        <div className="tl-head"><h2>My path so far</h2><p>2022 to now · {timeline.length} entries · pictures are illustrations<span className="tl-hint">· keep scrolling</span> <button className="tl-skip" onClick={() => { const el = ref.current; if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight - 60, behavior: "smooth" }); }}>Skip the timeline ↓</button></p></div>
        <div className="tl-step"><button className="btn" aria-label="Earlier entries" onClick={() => track.current?.scrollBy({ left: -340, behavior: "smooth" })}>←</button><button className="btn" aria-label="Later entries" onClick={() => track.current?.scrollBy({ left: 340, behavior: "smooth" })}>→</button></div>
        <div className="tl-rail"><i /></div>
        <div className="tl-track" ref={track}>
          {timeline.map((t, n) => (
            (() => {
              const href = t.open ? `#/${t.open}` : t.to ? `#${t.to}` : undefined;
              const body = (<>
                <span className="tl-when">{t.when}</span>
                <div className="tl-pic">
                  {(t.open && projArt[t.open]) || tlArt[t.what] ? <img className="tl-img" src={(t.open && projArt[t.open]) || tlArt[t.what]} alt="" loading="lazy" /> : null}
                  <b className="tl-n">{String(n + 1).padStart(2, "0")}</b>
                </div>
                <h3>{t.what}</h3>
                <p>{t.note}</p>
                {href ? <em>{t.open ? "Open →" : "See the area →"}</em> : null}
              </>);
              return href ? <a className="tl-card has" key={t.when + t.what} href={href}>{body}</a> : <article className="tl-card" key={t.when + t.what}>{body}</article>;
            })()
          ))}
        </div>
      </div>
    </section>
  );
}

// Wide pixel art scenes, each redrawn from one of my own photos. One sits behind each area title.
const scene: Record<Area, string> = { ai: "images/k-bay.jpg", embedded: "images/k-hills.jpg", robotics: "images/k-sunset.jpg", mechanical: "images/k-field.jpg" };
const footScene: Record<Area, string> = { ai: "images/k-field.jpg", embedded: "images/k-sunset.jpg", robotics: "images/k-bay.jpg", mechanical: "images/k-hills.jpg" };

// Some scenes also have a short silent loop. It plays only while it is on screen,
// and not at all for people who have asked their device for less motion.
const loops: Record<string, string> = { "images/k-sunset.jpg": "images/k-sunset.mp4", "images/k-field.jpg": "images/k-field.mp4", "images/k-hills.jpg": "images/k-hills.mp4" };

function Scene({ src, className }: { src: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const loop = loops[src];
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: "120px" });
    io.observe(v);
    return () => io.disconnect();
  }, [loop]);
  return (
    <div className={className} aria-hidden="true">
      <img src={src} alt="" loading="lazy" />
      {loop && <video ref={ref} key={loop} src={loop} poster={src} muted loop playsInline preload="none" />}
    </div>
  );
}

function AreaPage({ id, hidden, onZoom }: { id: Area; hidden: boolean; onZoom: (s: string, alt?: string) => void }) {
  const k = areas.findIndex((x) => x.id === id), ar = areas[k];
  const list = projects.filter((p) => p.area === id), small = more.filter((m) => m.area === id);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const next = areas[(k + 1) % areas.length];
  return (
    <main className="apage" key={id} id="work" inert={hidden ? true : undefined}>
      <header className="apage-head">
        <Scene src={scene[id]} className="apage-scene" />
        <a className="btn" href="#/">← Home</a>
        <div className="apage-title">
          <span>0{k + 1} / 04</span>
          <h1 className="apage-h">{ar.title}</h1>
          <p>{ar.blurb}</p>
        </div>
      </header>
      <h2 className="vh">Main projects</h2>
      <section className="acards">
        {list.map((p) => (
          <a className="acard" key={p.id} href={`#/${p.id}`}>
            <div className="acard-pic">{projArt[p.id] ? <img src={projArt[p.id]} alt="" loading="lazy" /> : null}{inside(p) && <i className="illo left">{inside(p)}</i>}<i className="illo">Illustration</i></div>
            <span className="acard-k">{p.number} · {p.tag}</span>
            <h3>{p.title}</h3>
            <p>{p.hook}</p>
            <em>{stat[p.id]} →</em>
          </a>
        ))}
      </section>
      {small.length > 0 && (
        <>
          <h2 className="acards-h">Smaller projects<span> · pictures are illustrations</span></h2>
          <section className="acards small">
            {small.map((m) => {
              const pic = tlArt[m.title] ?? m.images?.[0];
              return (
                <div className="acard flat" key={m.title}>
                  {pic && <button className="acard-pic" aria-label={`Enlarge picture of ${m.title}`} onClick={() => onZoom(pic, `${tlArt[m.title] ? "Illustration" : "Photo"} of ${m.title}`)}><img src={pic} alt="" loading="lazy" /><i className="illo">{tlArt[m.title] ? "Illustration" : "Photo"}</i></button>}
                  <span className="acard-k">{m.tag}</span>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                  {tlArt[m.title] && m.images && (
                    <div className="acard-photos"><span>{m.imagesLabel ?? "Photos"}</span>{m.images.map((src, n) => <button key={src} onClick={() => onZoom(src, `${m.imagesLabel ?? "Photo"}, picture ${n + 1}: ${m.title}`)} aria-label={`Open picture ${n + 1} of ${m.title}`}><img src={src} alt="" loading="lazy" /></button>)}</div>
                  )}
                  <em className="mono">{m.stack}{m.link && <> · <a href={m.link} target="_blank" rel="noreferrer">site ↗</a></>}</em>
                </div>
              );
            })}
          </section>
        </>
      )}
      <a className="pv-next apage-next" href={`#/area/${next.id}`}><span>Next area</span><b><WithArrow text={next.title} /></b></a>
    </main>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<{ area: Area | null; open: string | null }>({ area: null, open: null });
  const [zoom, setZoomRaw] = useState<{ src: string; alt: string } | null>(null);
  const setZoom = (src: string, alt = "Enlarged project picture") => setZoomRaw({ src, alt });
  const open = projects.find((p) => p.id === route.open) ?? null;
  // Pages live in the address: #/ is home, #/area/ai is an area page, #/heat is a project. Back and shared links work.
  useEffect(() => {
    const read = () => {
      const h = location.hash;
      const a = h.match(/^#\/area\/(\w+)$/), p = h.match(/^#\/(\w+)$/);
      if (a && areas.some((x) => x.id === a[1])) setRoute({ area: a[1] as Area, open: null });
      else if (p && projects.some((x) => x.id === p[1])) setRoute((r) => ({ area: r.area ?? null, open: p[1] }));
      else setRoute({ area: null, open: null });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    const here = open ? open.title : route.area ? areas.find((x) => x.id === route.area)?.title : "";
    document.title = here ? `${here} | Tony Tu` : "Tony Tu | Mechatronics and AI engineer";
  }, [open, route.area]);
  const go = (id: string) => { location.hash = `/${id}`; };
  const close = () => { location.hash = route.area ? `/area/${route.area}` : "/"; };
  const step = (d: number) => { if (!open) return; const k = (projects.indexOf(open) + d + projects.length) % projects.length; go(projects[k].id); };
  return (
    <>
      <a className="skip" href="#work" onClick={(e) => { e.preventDefault(); document.getElementById("work")?.scrollIntoView(); }}>Skip to the work</a>
      <Loader onDone={() => setReady(true)} />
      <Top area={route.area} hidden={!!open} />
      {route.area ? <AreaPage id={route.area} hidden={!!open} onZoom={setZoom} /> : (
      <main inert={open ? true : undefined}>
        <Hero ready={ready} />

        <section className="feat" id="work">
          <div className="sec-h"><h2><Words text="Featured work" /></h2><p>Three to start with</p></div>
          <div className="acards">
            {["assistant", "heat", "robocup"].map((fid) => { const p = projects.find((x) => x.id === fid)!; return (
              <a className="acard" key={p.id} href={`#/${p.id}`}>
                <div className="acard-pic"><img src={projArt[p.id]} alt="" loading="lazy" />{inside(p) && <i className="illo left">{inside(p)}</i>}<i className="illo">Illustration</i></div>
                <span className="acard-k">{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.hook}</p>
                <em>{stat[p.id]} →</em>
              </a>
            ); })}
          </div>
        </section>

        <div className="sec-h pad"><h2><Words text="All work, by area" /></h2><p>{projects.length} main projects and {more.length} smaller ones</p></div>
        <section className="doors">
          {areas.map((ar, k) => (
            <a key={ar.id} className="door" href={`#/area/${ar.id}`} >
              <div className="door-art"><img src={doorArt[ar.id]} alt="" loading="lazy" /><i className="illo">Illustration</i></div>
              <span>0{k + 1}</span>
              <h3>{ar.title}</h3>
              <p>{ar.blurb}</p>
              <em>{projects.filter((p) => p.area === ar.id).length + more.filter((m) => m.area === ar.id).length} projects →</em>
            </a>
          ))}
        </section>

        <Scene src="images/k-sunset.jpg" className="scene-band" />
        <section className={`about ${portrait ? "has-me" : ""}`} id="about">
          <div className="about-k">About</div>
          <h2 className="about-h"><Words text="I'm Tony, a Mechatronics Engineer." /></h2>
          <div className="about-t">
            <Reveal><p>I finished my BE (Hons) at the University of Canterbury in 2026. I like working where software meets hardware. One month I am working on a circuit board and its firmware, and the next on an AI tool or a robot.</p></Reveal>
            <Reveal><p>I learn fastest by building the whole thing and testing it on something real.</p></Reveal>
          </div>
          {portrait && <figure className="about-me"><img src={portrait} alt="Pixel art portrait of Tony Tu" loading="lazy" /><i className="illo">Illustration</i></figure>}
          <dl className="about-f">
            <div><dt>Currently in</dt><dd>Christchurch</dd></div>
            <div><dt>Degree</dt><dd>BE (Hons) Mechatronics, 2026</dd></div>
            <div><dt>Now</dt><dd>Engineering intern, Argus ManuTech</dd></div>
            {skills.map((s) => <div key={s.group}><dt>{s.group}</dt><dd>{s.items.join(", ")}</dd></div>)}
          </dl>
        </section>

        <Timeline />


      </main>
      )}

      <footer className="footer bay" inert={open ? true : undefined}>
        <img className="bay-img" src={route.area ? footScene[route.area] : "images/k-bay.jpg"} alt="" loading="lazy" />
        <div className="eyebrow">Contact</div>
        <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        <a className="gh" href={profile.github} target="_blank" rel="noreferrer">GitHub: UTYNOT ↗</a>
        <nav className="foot-nav" aria-label="Footer">{areas.map((x) => <a key={x.id} href={`#/area/${x.id}`}>{x.title}</a>)}<a href="#/">Home</a></nav>
        <div className="foot-row">
          <span>Illustrations are AI generated pixel art, made with Kling. The sky and landscape scenes are redrawn from my own photos. Real photos and plots are inside the projects that have them.</span>
        </div>
      </footer>

      {open && <ProjectView p={open} locked={!!zoom} onClose={close} onGo={step} onZoom={setZoom} />}
      {zoom && <Lightbox src={zoom.src} alt={zoom.alt} onClose={() => setZoomRaw(null)} />}
    </>
  );
}
