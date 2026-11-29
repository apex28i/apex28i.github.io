"use client";
import { useEffect, useState } from "react";
import type { Content } from "@/content";
import HeroFallback from "./HeroFallback";

function Rotator({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (document.documentElement.getAttribute("data-motion") === "reduce") return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), 2200);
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
      <div className="hero-bg" aria-hidden="true">
        <i className="aurora a1" />
        <i className="aurora a2" />
      </div>
      <div className="hero-visual no-scene">
        <HeroFallback />
      </div>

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
            <a className="btn btn-primary" href="#projects" data-magnetic>{h.view}</a>
            <a className="btn btn-ghost" href="/Zuhair-Saleh-CV.pdf" download data-magnetic>{h.cv}</a>
            <a className="btn btn-link" href="#contact">{h.contact} <span aria-hidden="true">{h.arrow}</span></a>
          </div>
          <dl className="hero-facts rise" style={{ ["--d" as string]: "430ms" }}>
            {[c.phoneApps.length, c.featured.length, c.experience.length].map((n, i) => (
              <div key={i}><dt>{h.facts[i]}</dt><dd>{String(n).padStart(2, "0")}</dd></div>
            ))}
          </dl>
        </div>
      </div>

      <a className="scroll-cue" href="#about" aria-label={h.scroll}>
        <span />
      </a>
    </section>
  );
}
