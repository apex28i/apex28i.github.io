"use client";
import { useEffect, useRef } from "react";
import data from "@/content/data.json";

/** The statement lights up word by word as it scrolls through the viewport. */
export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = data.statement.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".w"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spans.forEach((s) => s.classList.add("on"));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.28)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle("on", i < n));
    };
    const q = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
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
    <section id="about" className="section">
      <div className="wrap">
        <p className="kicker reveal" data-reveal>01 / About</p>
        <p ref={ref} className="statement" aria-label={data.statement}>
          {words.map((w, i) => (
            <span key={i} className="w" aria-hidden="true">{w}{" "}</span>
          ))}
        </p>
        <ul className="facts reveal" data-reveal>
          <li><b>Mobile</b><span>Flutter, Kotlin, Swift</span></li>
          <li><b>Backend</b><span>Node.js, NestJS, REST, GraphQL</span></li>
          <li><b>Delivery</b><span>Docker, CI/CD, Firebase</span></li>
        </ul>
      </div>
    </section>
  );
}
