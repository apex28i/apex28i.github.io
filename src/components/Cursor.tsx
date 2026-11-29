"use client";
import { useEffect, useRef } from "react";

/** A single soft cursor: a small navy dot that opens into a light ring over anything clickable.
    One element, transform-only, and the animation loop sleeps when the pointer is still.
    Text fields keep the normal text cursor. Fine pointers only. */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (root.getAttribute("data-motion") === "reduce") return;
    root.classList.add("has-cursor");
    let x = -100, y = -100, cx = -100, cy = -100, id = 0;
    let mag: HTMLElement | null = null;

    const tick = () => {
      cx += (x - cx) * 0.32;
      cy += (y - cy) * 0.32;
      if (el.current) el.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      id = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!id) id = requestAnimationFrame(tick); };
    const release = () => { if (mag) mag.style.transform = ""; mag = null; };

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      wake();
      const t = e.target as HTMLElement;
      const c = el.current;
      if (c) {
        const text = !!t.closest?.("input, textarea, .bot"); // Koki shows the native grab hand instead
        c.classList.toggle("is-hidden", text);
        c.classList.toggle("is-hover", !text && !!t.closest?.("a, button, [data-cursor], label"));
      }
      const m = t.closest?.<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== mag) release();
      if (m) {
        mag = m;
        const b = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - (b.left + b.width / 2)) * 0.18}px, ${(e.clientY - (b.top + b.height / 2)) * 0.25}px)`;
      }
    };
    const down = () => el.current?.classList.add("is-down");
    const up = () => el.current?.classList.remove("is-down");
    const leave = () => { el.current?.classList.add("is-hidden"); release(); };
    const enter = () => el.current?.classList.remove("is-hidden");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);
    return () => {
      if (id) cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
      root.classList.remove("has-cursor");
    };
  }, []);

  return <div ref={el} className="cursor" aria-hidden="true"><i /></div>;
}
