"use client";
import { useEffect, useRef, useState } from "react";

/** A short (~1.6s) first-visit intro. Skipped on repeat visits in the same session and for reduced motion. */
export default function Intro() {
  const [gone, setGone] = useState(false);
  const [done, setDone] = useState(false);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("no-intro")) {
      setGone(true);
      return;
    }
    const start = performance.now();
    const dur = 1000;
    let id = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      if (num.current) num.current.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (k < 1) id = requestAnimationFrame(tick);
      else {
        setDone(true);
        try { sessionStorage.setItem("apex-intro", "1"); } catch {}
        setTimeout(() => {
          setGone(true);
          root.classList.add("intro-done");
        }, 750);
      }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  if (gone) return null;
  return (
    <div className={`intro ${done ? "intro-out" : ""}`} aria-hidden="true">
      <div className="intro-inner">
        <span className="intro-mark" />
        <span className="intro-word">Zuhair Saleh</span>
        <span className="intro-num" ref={num}>000</span>
      </div>
      <div className="intro-bar"><i /></div>
    </div>
  );
}
