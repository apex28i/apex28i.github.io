"use client";
import { useEffect } from "react";

/** Page-wide living background: a dot grid that lights up around the cursor, grain, and a scroll progress bar. */
export default function Ambient() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    let x = window.innerWidth * 0.7;
    let y = window.innerHeight * 0.35;
    const apply = () => {
      raf = 0;
      root.style.setProperty("--cx", `${x}px`);
      root.style.setProperty("--cy", `${y}px`);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--progress", String(max > 0 ? window.scrollY / max : 0));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const spot = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--sx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }
      queue();
    };
    apply();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="ambient" aria-hidden="true">
        <div className="ambient-dots" />
        <div className="ambient-light" />
        <div className="ambient-grain" />
      </div>
    </>
  );
}
