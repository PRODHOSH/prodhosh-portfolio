"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { gsap, reducedMotion, setupGsap } from "./motion";
import { products, systems, type Product } from "./data";

/* ---------- Products: full-bleed panels that stack over each other as you scroll ---------- */

function CopyCmd({ cmd }: { cmd: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="pd-cmd" data-cursor={done ? "COPIED" : "COPY"}
      onClick={() => {
        navigator.clipboard?.writeText(cmd).then(() => { setDone(true); window.setTimeout(() => setDone(false), 1600); }, () => undefined);
      }}
      aria-label={`Copy command: ${cmd}`}
    >
      <span className="pd-cmd-p">$</span>
      <code>{cmd}</code>
      <i>{done ? <Check size={16} strokeWidth={2.8} /> : <Copy size={15} strokeWidth={2.4} />}</i>
    </button>
  );
}

// Types the real CLI session out once the panel is on screen.
function Terminal({ lines }: { lines: { cmd: string; out: string }[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<{ line: number; ch: number }>({ line: -1, ch: 0 });

  useEffect(() => {
    const el = root.current!;
    if (reducedMotion()) { const t = window.setTimeout(() => setTyped({ line: lines.length, ch: 0 }), 0); return () => window.clearTimeout(t); }
    let timer = 0;
    const run = (line: number, ch: number) => {
      setTyped({ line, ch });
      if (line >= lines.length) return;
      const full = lines[line].cmd.length;
      if (ch < full) timer = window.setTimeout(() => run(line, ch + 1), 55 + Math.random() * 60);
      else timer = window.setTimeout(() => run(line + 1, 0), 700);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); timer = window.setTimeout(() => run(0, 0), 350); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [lines]);

  return (
    <div className="pd-term" ref={root}>
      <div className="pd-term-bar"><i /><i /><i /><span>~/projects/new-repo</span></div>
      <div className="pd-term-body">
        {lines.map((l, i) => {
          if (i > typed.line) return null;
          const typing = i === typed.line;
          return (
            <div key={l.cmd}>
              <p className="pd-t-in"><b>❯</b> {typing ? l.cmd.slice(0, typed.ch) : l.cmd}{typing && <span className="pd-caret" />}</p>
              {!typing && <p className={`pd-t-out ${i === 0 ? "ok" : ""}`}>{i === 0 && <em>✓ </em>}{l.out}</p>}
            </div>
          );
        })}
        {typed.line >= lines.length && <p className="pd-t-in"><b>❯</b> <span className="pd-caret" /></p>}
      </div>
    </div>
  );
}

// Fuji Home: drag the handle across the TV to swap the stock home screen for Fuji Home.
function Compare({ before, after, credit }: { before: string; after: string; credit: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(50);
  const touched = useRef(false);

  useEffect(() => {
    if (reducedMotion()) return;
    const el = root.current!;
    // one slow sweep the first time it's on screen, so it's obvious the TV can be dragged
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const o = { v: 50 };
      gsap.timeline({ delay: 0.4 })
        .to(o, { v: 82, duration: 0.9, ease: "power2.inOut", onUpdate: () => { if (!touched.current) setX(o.v); } })
        .to(o, { v: 22, duration: 1.3, ease: "power2.inOut", onUpdate: () => { if (!touched.current) setX(o.v); } })
        .to(o, { v: 50, duration: 0.9, ease: "power2.inOut", onUpdate: () => { if (!touched.current) setX(o.v); } });
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure className="pd-cmp" ref={root} style={{ ["--x" as string]: `${x}%` }}>
      <div className="pd-tv">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="after" src={after} alt="Fuji Home: Mount Fuji with the clock behind the peak and one app dock" loading="lazy" decoding="async" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="before" src={before} alt="The stock Google TV home screen, full of sponsored rows" loading="lazy" decoding="async" />
        <span className="pd-cmp-l b">Before</span>
        <span className="pd-cmp-l a">Fuji Home</span>
        <i className="pd-cmp-h" aria-hidden><b>‹ ›</b></i>
        <input
          type="range" min={0} max={100} step={0.5} value={x} aria-label="Compare the stock home screen with Fuji Home" data-cursor="DRAG"
          onChange={(e) => { touched.current = true; setX(Number(e.target.value)); }}
        />
      </div>
      <figcaption>{credit}</figcaption>
    </figure>
  );
}

// Explore Once: what a repeated browser task costs per run. Claude pays once, Python replays for free.
const RUNS = [
  { h: 100, who: "c", note: "Claude explores" },
  { h: 3, who: "p" }, { h: 3, who: "p" }, { h: 3, who: "p" },
  { h: 22, who: "c", note: "Site changed, Claude fixes one step" },
  { h: 3, who: "p" }, { h: 3, who: "p" }, { h: 3, who: "p" },
];

function Tokens() {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.45 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`pd-tok ${on ? "on" : ""}`} ref={root}>
      <div className="pd-tok-head">
        <p>Tokens spent on the same task</p>
        <span><i className="c" />Claude <i className="p" />Python</span>
      </div>
      <div className="pd-tok-bars">
        {RUNS.map((r, i) => (
          <div className="pd-tok-col" key={i}>
            {r.note && <em className={i === 0 ? "first" : ""}>{r.note}</em>}
            <b className={r.who} style={{ height: `${r.h}%`, transitionDelay: `${i * 0.09}s` }} />
            <span>Run {i + 1}</span>
          </div>
        ))}
      </div>
      <p className="pd-tok-note">Illustrative. Anthropic measured up to 98.7% fewer tokens when repeat work moves into code.</p>
    </div>
  );
}

function Panel({ p, i }: { p: Product; i: number }) {
  const m = p.media;
  return (
    <article className={`pd t-${p.tone}`} style={{ ["--i" as string]: i }}>
      <div className="pd-inner">
        <div className="pd-copy">
          <p className="pd-top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.logo} alt="" width={40} height={40} loading="lazy" />
            {p.kind}
          </p>
          <h3 className="pd-name">{p.name}</h3>
          <p className="pd-line">{p.line}</p>
          <p className="pd-body">{p.body}</p>
          <div className="pd-try">
            {"cmd" in p.try ? (
              <CopyCmd cmd={p.try.cmd} />
            ) : (
              <a className="pd-go" href={p.try.href} target="_blank" rel="noopener noreferrer" data-cursor="TRY">
                {p.try.label}<i><ArrowUpRight size={16} strokeWidth={2.6} /></i>
              </a>
            )}
            <a className="pd-link" href={p.link.href} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">{p.link.label}<ArrowUpRight size={15} strokeWidth={2.4} /></a>
          </div>
        </div>
        <div className="pd-media">
          <span className="pd-sticker">{p.sticker}</span>
          {"term" in m && <Terminal lines={m.term} />}
          {"img" in m && (
            <div className="pd-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.img} alt={m.alt} loading="lazy" decoding="async" />
            </div>
          )}
          {"before" in m && <Compare before={m.before} after={m.after} credit={m.credit} />}
          {"tokens" in m && <Tokens />}
        </div>
      </div>
      <div className="pd-shade" aria-hidden />
    </article>
  );
}

export function Products() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    setupGsap();
    const ctx = gsap.context(() => {
      gsap.from(".pd-title span", {
        yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: ".pd-title", start: "top 85%" },
      });
      if (reducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".pd");
        // as the next panel slides over, the one underneath sinks back a little and dims
        panels.slice(0, -1).forEach((el, i) => {
          const next = panels[i + 1];
          gsap.timeline({ scrollTrigger: { trigger: next, start: "top bottom", end: "top 20%", scrub: true } })
            .to(el.querySelector(".pd-inner"), { scale: 0.94, yPercent: -2, ease: "none" }, 0)
            .to(el.querySelector(".pd-shade"), { opacity: 1, ease: "none" }, 0);
        });
        gsap.from(".pd-media", {
          y: 60, rotate: 3, opacity: 0, duration: 1.1, ease: "power4.out",
          scrollTrigger: { trigger: ".pd-stack", start: "top 80%" },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="products" id="products" ref={root}>
      <div className="pd-head">
        <p className="eyebrow">PRODUCTS · FREE TO USE</p>
        <h2 className="pd-title"><span>MADE TO</span><span className="o">BE USED</span></h2>
        <p className="pd-count">{String(products.length).padStart(2, "0")} products, all open source.<br />Install one in a minute.</p>
      </div>
      <div className="pd-stack">
        {products.map((p, i) => <Panel key={p.name} p={p} i={i} />)}
      </div>
    </section>
  );
}

/* ---------- Internal systems: a schematic workspace with every row redacted ---------- */

const BARS = [72, 48, 86, 58, 64, 40, 78, 52];

export function Systems() {
  const root = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const paused = useRef(false);
  const area = systems.modules[cur];

  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => { if (!paused.current) setCur((c) => (c + 1) % systems.modules.length); }, 2600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setupGsap();
    const ctx = gsap.context(() => {
      gsap.from(".sy-tile", { y: 18, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 });
    }, root);
    return () => ctx.revert();
  }, [cur]);

  useEffect(() => {
    setupGsap();
    const ctx = gsap.context(() => {
      gsap.from(".sy-title span", {
        yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: ".sy-title", start: "top 88%" },
      });
      gsap.from(".sy-win", {
        y: 80, rotate: 2, opacity: 0, duration: 1.2, ease: "power4.out",
        scrollTrigger: { trigger: ".sy-win", start: "top 90%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const total = systems.modules.reduce((s, m) => s + m.items.length, 0);

  return (
    <div className="systems" ref={root}>
      <div className="sy-copy">
        <p className="eyebrow">ALSO · THE WORK YOU DON’T SEE</p>
        <h3 className="sy-title"><span>I BUILD THE</span><span>SOFTWARE TEAMS</span><span className="o">RUN ON</span></h3>
        <p className="sy-lead">
          Internal workspaces, ERPs and admin consoles for organisations: orders to invoices, production to payroll, all behind one login. They replace the spreadsheets, WhatsApp threads and manual follow-ups that slow a team down.
        </p>
        <p className="sy-for">{systems.who}</p>
        <p className="sy-note">Client data stays private, so here’s the shape of it instead.</p>
        <a className="sy-cta" href="#contact" data-contact data-cursor="TALK">Need one for your team?<i><ArrowUpRight size={16} strokeWidth={2.6} /></i></a>
      </div>

      <div className="sy-win" onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}>
        <span className="sy-stamp" aria-hidden>CLIENT DATA · REDACTED</span>
        <div className="sy-bar"><i /><i /><i /><span>workspace.yourcompany.com</span></div>
        <div className="sy-app">
          <nav className="sy-side" aria-label="Workspace areas">
            <p className="sy-brand"><b>W</b>Workspace</p>
            {systems.modules.map((m, i) => (
              <button key={m.area} className={i === cur ? "on" : ""} onClick={() => setCur(i)} onMouseEnter={() => setCur(i)} data-cursor="">
                {m.area}<sup>{m.items.length}</sup>
              </button>
            ))}
            <p className="sy-sum">{total}+ modules<br />one login</p>
          </nav>
          <div className="sy-main" aria-live="polite">
            <div className="sy-main-head">
              <h4>{area.area}</h4>
              <span className="sy-pill">Live</span>
            </div>
            <div className="sy-tiles">
              {area.items.map((it, k) => (
                <div className="sy-tile" key={it}>
                  <span>{it}</span>
                  <i className="sy-red" style={{ width: `${BARS[(k + cur) % BARS.length]}%` }} />
                  <i className="sy-red s" style={{ width: `${BARS[(k + cur + 3) % BARS.length] - 20}%` }} />
                </div>
              ))}
            </div>
            <div className="sy-rows" aria-hidden>
              {[0, 1, 2].map((r) => (
                <div className="sy-row" key={r}>
                  <i className="sy-dot" />
                  <i className="sy-red" style={{ width: `${BARS[(r + cur) % BARS.length] / 2}%` }} />
                  <i className="sy-red s" style={{ width: `${BARS[(r + cur + 2) % BARS.length] / 3}%` }} />
                  <i className="sy-chip" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
