"use client";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content";
import DiagramFrame from "./DiagramFrame";
import { diagramFor } from "./Diagrams";

function Logo({ src, tile, name, size = "lg" }: { src: string; tile: string; name: string; size?: "lg" | "sm" }) {
  return (
    <span className={`logo logo-${size} ${tile === "light" ? "logo-light" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`${name} logo`} loading="lazy" decoding="async" width={64} height={64} />
    </span>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Featured case studies stack as you scroll: each card pins, the next one slides over it,
    and the one underneath settles back slightly. Transform/opacity only. */
function Cases({ c }: { c: Content }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    if (document.documentElement.getAttribute("data-motion") === "reduce") return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".case"));
    const wide = window.matchMedia("(min-width: 761px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next || !wide.matches) {
          card.style.transform = "";
          card.style.setProperty("--dim", "0");
          return;
        }
        const pinTop = parseFloat(getComputedStyle(card).top) || 0;
        const p = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - pinTop) / (vh * 0.85)));
        card.style.transform = `scale(${1 - p * 0.05})`;
        card.style.setProperty("--dim", p.toFixed(3));
      });
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", q, { passive: true });
    window.addEventListener("resize", q);
    return () => {
      window.removeEventListener("scroll", q);
      window.removeEventListener("resize", q);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const total = c.featured.length;
  return (
    <div className="cases" ref={wrap}>
      {c.featured.map((p, i) => {
        const d = diagramFor(p.id, c.dg);
        return (
          <article key={p.id} className="case" style={{ ["--hue" as string]: p.hue, ["--i" as string]: i }}>
            <header className="case-top">
              <span className="case-no" aria-hidden="true">{pad(i + 1)}</span>
              <Logo src={p.logo} tile={p.tile} name={p.name} />
              <div className="case-title">
                <h3>
                  {p.name}
                  {p.alt && <span className="alt">{p.alt}</span>}
                </h3>
                <span className="case-kind">{p.kind}</span>
              </div>
              <span className="case-count" aria-hidden="true">{pad(i + 1)} / {pad(total)}</span>
            </header>

            <div className="case-grid">
              <div className="case-viz">
                <DiagramFrame caption={d.caption}>{d.node}</DiagramFrame>
              </div>
              <div className="case-body">
                <p className="case-lead">{p.lead}</p>
                <p className="case-sum">{p.summary}</p>
                <ol className="case-caps">
                  {p.capabilities.map((x, k) => (
                    <li key={x}><span aria-hidden="true">{pad(k + 1)}</span>{x}</li>
                  ))}
                </ol>
                <ul className="chips" aria-label={`${p.name} ${c.ui.projects.tech}`} dir="ltr">
                  {p.stack.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Other work as an editorial index: one large row per product, opening in place. */
function Index({ c }: { c: Content }) {
  const [open, setOpen] = useState(0);
  const u = c.ui.projects;
  return (
    <div className="idx">
      <div className="idx-side reveal" data-reveal>
        <h3 className="idx-title">{u.other}</h3>
        <p className="idx-count">{u.count.replace("{n}", String(c.other.length))}</p>
      </div>
      <ol className="idx-list">
        {c.other.map((p, i) => {
          const on = open === i;
          const id = `idx-${p.id}`;
          return (
            <li key={p.id} className={`idx-item reveal ${on ? "open" : ""}`} data-reveal style={{ ["--d" as string]: `${i * 50}ms` }}>
              <button type="button" className="idx-row" aria-expanded={on} aria-controls={id} onClick={() => setOpen(on ? -1 : i)}>
                <span className="idx-no">{pad(i + 1)}</span>
                <Logo src={p.logo} tile={p.tile} name={p.name} size="sm" />
                <span className="idx-name">
                  {p.name}
                  {p.alt && <span className="alt">{p.alt}</span>}
                </span>
                <span className="idx-kind">{p.kind}</span>
                <span className="idx-plus" aria-hidden="true" />
              </button>
              <div className="idx-panel" id={id} role="region" aria-label={p.name}>
                <div className="idx-panel-in">
                  <p>{p.summary}</p>
                  <ul className="chips chips-sm" aria-label={`${p.name} ${u.tech}`} dir="ltr">
                    {p.stack.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Projects({ c }: { c: Content }) {
  const u = c.ui.projects;
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{u.kicker}</p>
          <h2 className="h2">{u.title}</h2>
          <p className="lede">{u.lede}</p>
        </div>
        <Cases c={c} />
        <Index c={c} />
      </div>
    </section>
  );
}
