"use client";
import { useEffect, useRef } from "react";
import type { Content } from "@/content";

/** The seven layers of one request; the orange dot follows the scroll position. */
export default function RequestPath({ c }: { c: Content }) {
  const ref = useRef<HTMLDivElement>(null);
  const u = c.ui.anatomy;

  useEffect(() => {
    const box = ref.current!;
    const dot = box.querySelector<HTMLElement>(".path-dot")!;
    const nodes = Array.from(box.querySelectorAll<HTMLElement>(".node"));
    const still = document.documentElement.hasAttribute("data-lite") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight;
      const tall = nodes[0].offsetTop !== nodes[6].offsetTop;
      const span = tall ? r.height * 0.9 : vh * 0.45;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.75 - r.top) / span));
      const a = nodes[0].getBoundingClientRect();
      const b = nodes[6].getBoundingClientRect();
      dot.style.transform = `translate(${a.left - r.left + (b.left - a.left) * p}px, ${a.top - r.top + (b.top - a.top) * p}px)`;
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    document.fonts?.ready.then(q);
    window.addEventListener("scroll", q, { passive: true });
    window.addEventListener("resize", q);
    return () => {
      window.removeEventListener("scroll", q);
      window.removeEventListener("resize", q);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="anatomy" className="section white">
      <div className="wrap">
        <div className="head">
          <h2>{u.title}</h2>
          <p>{u.lede}</p>
        </div>
        <div className="path" ref={ref}>
          <ol>
            {c.anatomy.map((s, i) => (
              <li key={s.label}>
                <i className="node" aria-hidden="true" />
                <span className="path-no">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.label}</h3>
                <p>{s.short}</p>
                <p className="mono" dir="ltr">{s.chips}</p>
              </li>
            ))}
          </ol>
          <i className="path-dot" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
