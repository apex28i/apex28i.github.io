"use client";
import { useEffect, useRef } from "react";

/** Adds pointer parallax to the CSS-only 3D phone and pauses its animations while off screen.
    One element is transformed; nothing else is touched. */
export default function HeroStage({ children, label }: { children: React.ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const tilt = stage.current;
    if (!el || !tilt) return;
    const html = document.documentElement;
    const calm = html.hasAttribute("data-lite") || matchMedia("(prefers-reduced-motion: reduce)").matches;

    // pause every animation while the phone is not on screen
    const io = new IntersectionObserver(([e]) => el.classList.toggle("hp-paused", !e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);

    let raf = 0;
    let tx = 0, ty = 0;
    const apply = () => { raf = 0; tilt.style.transform = `rotateY(${tx}deg) rotateX(${ty}deg)`; };
    const move = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * 16;
      ty = -(e.clientY / innerHeight - 0.5) * 10;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const fine = !calm && matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      if (fine) window.removeEventListener("pointermove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hp" ref={root} role="img" aria-label={label}>
      <div className="hp-stage" ref={stage}>{children}</div>
    </div>
  );
}
