"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Inertial scrolling for the cinematic feel. Off for reduced motion; touch keeps native scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    if (document.documentElement.getAttribute("data-motion") === "reduce") return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href^='#']");
      if (!a) return;
      const hash = a.getAttribute("href") || "";
      if (hash.length < 2) return;
      const el = hash === "#top" ? null : document.querySelector(hash);
      if (hash !== "#top" && !el) return;
      e.preventDefault();
      lenis.scrollTo(el ?? 0, { offset: el ? -70 : 0 });
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(id);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}
