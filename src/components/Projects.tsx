"use client";
import { useRef, useState } from "react";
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

/** Featured work as a showcase: the four products listed on one side, the selected one in a
    panel that slides in when it changes. Click or use the arrow keys. No scroll effects. */
function Showcase({ c }: { c: Content }) {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = c.featured;
  const p = list[sel];
  const d = diagramFor(p.id, c.dg);
  const choose = (n: number) => {
    setSel(n);
    if (n !== sel) window.dispatchEvent(new CustomEvent("koki", { detail: { type: "project", name: list[n].name, kind: list[n].kind } }));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const n = (sel + next + list.length) % list.length;
    choose(n);
    tabs.current[n]?.focus();
  };

  return (
    <div className="show" style={{ ["--hue" as string]: p.hue }}>
      <div className="show-tabs" role="tablist" aria-orientation="vertical" onKeyDown={onKey}>
        {list.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={i === sel}
            aria-controls="show-panel"
            tabIndex={i === sel ? 0 : -1}
            className={`show-tab ${i === sel ? "on" : ""}`}
            style={{ ["--hue" as string]: x.hue }}
            onClick={() => choose(i)}
          >
            <span className="show-no">{String(i + 1).padStart(2, "0")}</span>
            <Logo src={x.logo} tile={x.tile} name={x.name} size="sm" />
            <span className="show-tab-txt">
              <span className="show-name">{x.name}</span>
              <span className="show-kind">{x.kind}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="show-panel" role="tabpanel" id="show-panel" aria-labelledby={`tab-${p.id}`} key={p.id}>
        <header className="show-top">
          <Logo src={p.logo} tile={p.tile} name={p.name} />
          <div>
            <h3 className="show-title">{p.name}{p.alt && <span className="alt">{p.alt}</span>}</h3>
            <span className="show-pill">{p.kind}</span>
          </div>
          <span className="show-count" aria-hidden="true">{String(sel + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span>
        </header>
        <p className="show-lead">{p.lead}</p>
        <div className="show-grid">
          <div className="show-viz">
            <DiagramFrame caption={d.caption}>{d.node}</DiagramFrame>
          </div>
          <div className="show-body">
            <p className="show-sum">{p.summary}</p>
            <ol className="show-caps">
              {p.capabilities.map((x, k) => (
                <li key={x}><span aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>{x}</li>
              ))}
            </ol>
            <ul className="chips" aria-label={`${p.name} ${c.ui.projects.tech}`} dir="ltr">
              {p.stack.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>
      </div>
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
            <li key={p.id} className="idx-item reveal" data-open={on ? "true" : "false"} data-reveal style={{ ["--d" as string]: `${i * 50}ms` }}>
              <button type="button" className="idx-row" aria-expanded={on} aria-controls={id} onClick={() => { setOpen(on ? -1 : i); if (!on) window.dispatchEvent(new CustomEvent("koki", { detail: { type: "idx", name: p.name } })); }}>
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
        <Showcase c={c} />
        <Index c={c} />
      </div>
    </section>
  );
}
