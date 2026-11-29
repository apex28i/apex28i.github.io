"use client";
import { useEffect, useRef } from "react";

/** Scroll progress bar. Writes one transform on one element, nothing on the document root. */
export default function Ambient() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const apply = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
    // card spotlight: only the hovered card gets updated
    const move = (e: PointerEvent) => {
      const spot = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-spot]");
      if (!spot) return;
      const r = spot.getBoundingClientRect();
      spot.style.setProperty("--sx", `${e.clientX - r.left}px`);
      spot.style.setProperty("--sy", `${e.clientY - r.top}px`);
    };
    apply();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("pointermove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <div className="ambient no-scene" aria-hidden="true" />
    </>
  );
}
