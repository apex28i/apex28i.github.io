"use client";
import { useEffect, useRef } from "react";

/** Wraps an SVG diagram; freezes SMIL motion for visitors who prefer reduced motion. */
export default function DiagramFrame({ children, caption }: { children: React.ReactNode; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current?.querySelector("svg")?.pauseAnimations?.();
    }
  }, []);
  return (
    <figure className="viz" ref={ref}>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
