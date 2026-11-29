"use client";
import { useEffect, useRef } from "react";

/** Custom cursor (dot + trailing ring with contextual label) and magnetic elements. Fine pointers only. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (root.getAttribute("data-motion") === "reduce") return;
    root.classList.add("has-cursor");
    let x = -100, y = -100, rx = -100, ry = -100, id = 0;
    let mag: HTMLElement | null = null;

    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);

    const release = () => {
      if (mag) mag.style.transform = "";
      mag = null;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const t = e.target as HTMLElement;
      const hit = t.closest?.<HTMLElement>("a, button, [data-cursor], input, label");
      const r = ring.current;
      if (r) {
        r.classList.toggle("is-hover", !!hit);
        r.classList.toggle("is-text", !!t.closest?.("input, textarea"));
        const text = t.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor || "";
        r.classList.toggle("has-label", !!text);
        if (label.current) label.current.textContent = text;
      }
      const m = t.closest?.<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== mag) release();
      if (m) {
        mag = m;
        const b = m.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2);
        const dy = e.clientY - (b.top + b.height / 2);
        m.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
      }
    };
    const down = () => ring.current?.classList.add("is-down");
    const up = () => ring.current?.classList.remove("is-down");
    const leave = () => {
      x = y = -100;
      release();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span ref={label} /></div>
    </>
  );
}
