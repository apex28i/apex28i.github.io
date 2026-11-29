"use client";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content";

/** Scroll-driven layers. With the 3D journey on, the stack is drawn in WebGL behind the steps;
    without it, the DOM stack card below is shown instead. */
export default function Anatomy({ c }: { c: Content }) {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }),
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
    );
    steps.current.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, []);

  const a = c.anatomy[active];
  const u = c.ui.anatomy;
  return (
    <section id="anatomy" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{u.kicker}</p>
          <h2 className="h2">{u.title}</h2>
          <p className="lede">{u.lede}</p>
        </div>

        <div className="anatomy">
          <div className="stack no-scene" aria-hidden="true">
            <div className="stack-rail" />
            <span className="packet" style={{ ["--i" as string]: active }} />
            {c.anatomy.map((s, i) => (
              <div key={s.label} className={`stack-row ${i === active ? "active" : ""} ${i < active ? "past" : ""}`}>
                <span className="stack-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="stack-label">{s.label}</span>
                <span className="stack-tags">{i === active ? a.tags.slice(0, 3).join(" · ") : ""}</span>
              </div>
            ))}
          </div>

          <ol className="steps">
            {c.anatomy.map((s, i) => (
              <li key={s.label} data-i={i} ref={(el) => { steps.current[i] = el; }} className={`step ${i === active ? "active" : ""}`}>
                <span className="step-no">{String(i + 1).padStart(2, "0")} / {s.label}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul className="chips" dir="ltr">
                  {s.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
