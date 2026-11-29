"use client";
import { useEffect, useState } from "react";
import type { Content } from "@/content";
import HeroPhone from "./HeroPhone";

function Rotator({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const html = document.documentElement;
    if (html.hasAttribute("data-lite") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), 2400);
    return () => clearInterval(id);
  }, [items.length]);
  return (
    <span className="rotator">
      <span key={i} className="rotator-word">{items[i]}</span>
    </span>
  );
}

export default function Hero({ c }: { c: Content }) {
  const h = c.ui.hero;
  return (
    <section id="top" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow rise" style={{ ["--d" as string]: "0ms" }}>
            <span className="dot" /> {h.open}
          </p>
          <h1 className="hero-name rise" style={{ ["--d" as string]: "80ms" }}>
            {c.name.split(" ").map((word, w) => (
              <span key={w} className="hn-line">
                {word.split("").map((ch, i) => (
                  <span key={i} className="ch">{ch}</span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero-role rise" style={{ ["--d" as string]: "160ms" }}>
            <span className="role-title">{c.title}</span>
            <span className="accent">{c.positioning}</span>
          </p>
          <p className="hero-line rise" style={{ ["--d" as string]: "230ms" }}>
            <span className="prompt" aria-hidden="true">&gt;</span> {h.build} <Rotator items={c.rotating} />
          </p>
          <p className="hero-intro rise" style={{ ["--d" as string]: "290ms" }}>{c.tagline}</p>
          <div className="hero-cta rise" style={{ ["--d" as string]: "360ms" }}>
            <a className="btn btn-primary" href="#projects">{h.view}</a>
            <a className="btn btn-ghost" href="/Zuhair-Saleh-CV.pdf" download>{h.cv}</a>
            <a className="btn btn-link" href="#contact">{h.contact} <span aria-hidden="true">{h.arrow}</span></a>
          </div>
          <dl className="hero-facts rise" style={{ ["--d" as string]: "430ms" }}>
            {[c.phoneApps.length, c.featured.length, c.experience.length].map((n, i) => (
              <div key={i}><dt>{h.facts[i]}</dt><dd>{String(n).padStart(2, "0")}</dd></div>
            ))}
          </dl>
        </div>
        <div className="hero-stage-col">
          <HeroPhone c={c} />
        </div>
      </div>
    </section>
  );
}
