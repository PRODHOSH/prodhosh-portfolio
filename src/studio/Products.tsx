"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { gsap, reducedMotion, setupGsap } from "./motion";
import { products, systems, type Product } from "./data";

/* ---------- Products: a typographic index. Hovering a row raises an orange fill behind it
   and floats a tilted preview card that trails the cursor. ---------- */

function CopyCmd({ cmd }: { cmd: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="px-cmd" data-cursor={done ? "COPIED" : "COPY"} aria-label={`Copy command: ${cmd}`}
      onClick={() => navigator.clipboard?.writeText(cmd).then(() => { setDone(true); window.setTimeout(() => setDone(false), 1600); }, () => undefined)}
    >
      <code>{cmd}</code>
      <i>{done ? <Check size={14} strokeWidth={3} /> : <Copy size={13} strokeWidth={2.4} />}</i>
    </button>
  );
}

function Preview({ p }: { p: Product }) {
  const v = p.preview;
  if ("term" in v) {
    return (
      <div className="pv-term">
        <div className="pv-term-bar"><i /><i /><i /></div>
        {v.term.map((l, k) => (
          l.startsWith("✓") ? <p key={k} className="ok">{l}</p> : <p key={k}><b>❯</b> {l}</p>
        ))}
        <p><b>❯</b> <span className="pv-caret" /></p>
      </div>
    );
  }
  return (
    <div className={`pv-img ${v.after ? "swap" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={v.img} alt={v.alt} loading="lazy" decoding="async" />
      {/* the TV one wipes from the stock home screen to Fuji Home and back */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.after && <img className="after" src={v.after} alt="" loading="lazy" decoding="async" />}
    </div>
  );
}

export function Products() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    setupGsap();
    const ctx = gsap.context(() => {
      gsap.from(".pd-title span", {
        yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: ".pd-title", start: "top 85%" },
      });
      gsap.from(".px-row", {
        y: 40, opacity: 0, duration: 0.9, ease: "power4.out", stagger: 0.08,
        scrollTrigger: { trigger: ".px-list", start: "top 85%", once: true },
      });
    }, root);

    // the preview trails the pointer and leans into the direction it's moving
    const el = float.current!;
    if (reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return () => ctx.revert();
    const xTo = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3" });
    const rTo = gsap.quickTo(el, "rotate", { duration: 0.6, ease: "power3" });
    let last = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX); yTo(e.clientY);
      rTo(gsap.utils.clamp(-12, 12, (e.clientX - last) * 0.6) - 4);
      last = e.clientX;
    };
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); ctx.revert(); };
  }, []);

  return (
    <section className="products" id="products" ref={root}>
      <div className="pd-head">
        <p className="eyebrow">PRODUCTS · FREE TO USE</p>
        <h2 className="pd-title"><span>MADE TO</span><span className="o">BE USED</span></h2>
        <p className="pd-count">{String(products.length).padStart(2, "0")} products, all open source.<br />Install one in a minute.</p>
      </div>

      <ul className="px-list" onPointerLeave={() => setActive(null)}>
        {products.map((p, i) => (
          <li className={`px-row ${active === i ? "on" : ""}`} key={p.name} onPointerEnter={() => setActive(i)}>
            <a className="px-hit" href={p.href} target="_blank" rel="noopener noreferrer" data-cursor="TRY" aria-label={`${p.name}: ${p.line}`} />
            <span className="px-n">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="px-name">{p.name}</h3>
            <div className="px-meta">
              <b>{p.kind}</b>
              <p>{p.line}</p>
              {p.cmd && <CopyCmd cmd={p.cmd} />}
            </div>
            <i className="px-go" aria-hidden><ArrowUpRight size={22} strokeWidth={2.4} /></i>
            <div className="px-mobile" aria-hidden><Preview p={p} /></div>
          </li>
        ))}
      </ul>

      <div className={`px-float ${active !== null ? "show" : ""}`} ref={float} aria-hidden>
        {products.map((p, i) => (
          <div className={`px-card ${active === i ? "on" : ""}`} key={p.name}><Preview p={p} /></div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Internal systems: three real engagements as case lines, client names blacked out ---------- */

function Redacted({ text }: { text: string }) {
  const parts = text.split(/\{(\d+)\}/);
  return (
    <>
      {parts.map((part, k) =>
        k % 2 ? (
          <span key={k} className="rd" style={{ ["--w" as string]: `${part}ch` }} data-cursor="CLASSIFIED" aria-label="client name redacted" role="img" />
        ) : (
          <Fragment key={k}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function Systems() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setupGsap();
    const ctx = gsap.context(() => {
      gsap.from(".sy-title span", {
        yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: ".sy-title", start: "top 88%" },
      });
      // each file slides in, then its bar is "inked" over the name, left to right
      gsap.utils.toArray<HTMLElement>(".sy-file").forEach((f) => {
        const t = gsap.timeline({ scrollTrigger: { trigger: f, start: "top 88%", once: true } });
        t.from(f, { y: 36, opacity: 0, duration: 0.8, ease: "power4.out" })
          .from(f.querySelectorAll(".rd"), { scaleX: 0, duration: 0.55, ease: "power3.inOut", stagger: 0.1 }, "-=0.35");
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="systems" ref={root}>
      <div className="sy-head">
        <p className="eyebrow">ALSO · THE WORK YOU DON’T SEE</p>
        <h3 className="sy-title"><span>I BUILD THE SOFTWARE</span><span className="o">TEAMS RUN ON</span></h3>
        <p className="sy-lead">Internal workspaces and ERPs that replace spreadsheets, WhatsApp threads and manual follow-ups. The clients stay private, so the names are blacked out.</p>
      </div>
      <ol className="sy-files">
        {systems.files.map((f, i) => (
          <li className="sy-file" key={f.tag}>
            <span className="sy-no">FILE {String(i + 1).padStart(2, "0")}</span>
            <p className="sy-text"><Redacted text={f.text} /></p>
            <span className="sy-tag">{f.tag}</span>
          </li>
        ))}
      </ol>
      <div className="sy-foot">
        <p>{systems.modules}</p>
        <a className="sy-cta" href="#contact" data-contact data-cursor="TALK">Need one for your team?<i><ArrowUpRight size={16} strokeWidth={2.6} /></i></a>
      </div>
    </div>
  );
}
