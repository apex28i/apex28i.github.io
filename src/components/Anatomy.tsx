"use client";
import { useEffect, useRef, useState } from "react";
import data from "@/content/data.json";

/** Scroll-driven: a request travels down the stack while the matching step comes into focus. */
export default function Anatomy() {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
    );
    steps.current.forEach((s) => s && io.observe(s));
    return () => io.disconnect();
  }, []);

  const a = data.anatomy[active];
  return (
    <section id="anatomy" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">02 / How I build</p>
          <h2 className="h2">Anatomy of a product.</h2>
          <p className="lede">Follow one request from the screen to the server and back. Every layer below is something I have built and shipped.</p>
        </div>

        <div className="anatomy">
          <div className="stack" aria-hidden="true">
            <div className="stack-rail" />
            <span className="packet" style={{ ["--i" as string]: active }} />
            {data.anatomy.map((s, i) => (
              <div key={s.label} className={`stack-row ${i === active ? "active" : ""} ${i < active ? "past" : ""}`}>
                <span className="stack-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="stack-label">{s.label}</span>
                <span className="stack-tags">{i === active ? a.tags.slice(0, 3).join(" · ") : ""}</span>
              </div>
            ))}
          </div>

          <ol className="steps">
            {data.anatomy.map((s, i) => (
              <li
                key={s.label}
                data-i={i}
                ref={(el) => { steps.current[i] = el; }}
                className={`step ${i === active ? "active" : ""}`}
              >
                <span className="step-no">{String(i + 1).padStart(2, "0")} / {s.label}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <ul className="chips">
                  {s.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
