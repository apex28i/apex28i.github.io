"use client";
import { useEffect, useState } from "react";

export default function Rotator({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), 2200);
    return () => clearInterval(id);
  }, [items.length]);
  return (
    <span className="rotator" aria-live="off">
      <span key={i} className="rotator-word">{items[i]}</span>
    </span>
  );
}
