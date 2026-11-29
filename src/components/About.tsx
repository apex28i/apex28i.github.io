"use client";
import { useEffect, useRef } from "react";
import type { Content } from "@/content";

/** The statement lights up word by word as it scrolls through the viewport. */
export default function About({ c }: { c: Content }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = c.statement.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".w"));
    if (document.documentElement.getAttribute("data-motion") === "reduce") {
      spans.forEach((s) => s.classList.add("on"));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle("on", i < n));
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

  return (
    <section id="about" className="section about-sec">
      <div className="wrap">
        <p className="kicker reveal" data-reveal>{c.ui.about.kicker}</p>
        <p ref={ref} className="statement" aria-label={c.statement}>
          {words.map((w, i) => (
            <span key={i} className="w" aria-hidden="true">{w}{" "}</span>
          ))}
        </p>
        <ul className="facts reveal" data-reveal>
          {c.ui.about.facts.map(([k, v]) => (
            <li key={k}><b>{k}</b><span>{v}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
