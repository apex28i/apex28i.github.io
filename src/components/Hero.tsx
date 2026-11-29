"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import data from "@/content/data.json";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function canRunScene(): boolean {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const cores = navigator.hardwareConcurrency;
    if (cores !== undefined && cores <= 2) return false;
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Hero() {
  const [scene, setScene] = useState(false);
  useEffect(() => {
    setScene(canRunScene());
  }, []);

  return (
    <section id="top" className="hero">
      <div className="hero-bg" aria-hidden="true" />
      <div className={`hero-visual ${scene ? "has-scene" : ""}`} aria-hidden="true">
        {scene ? <HeroScene /> : <div className="gem-fallback"><i /><i /><i /></div>}
      </div>

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow rise" style={{ ["--d" as string]: "0ms" }}>
            <span className="dot" /> Open to opportunities
          </p>
          <h1 className="hero-name rise" style={{ ["--d" as string]: "80ms" }}>{data.name}</h1>
          <p className="hero-role rise" style={{ ["--d" as string]: "160ms" }}>
            <span className="role-title">{data.title}</span>
            <span className="accent">{data.positioning}</span>
          </p>
          <p className="hero-intro rise" style={{ ["--d" as string]: "240ms" }}>{data.tagline}</p>
          <div className="hero-cta rise" style={{ ["--d" as string]: "320ms" }}>
            <a className="btn btn-primary" href="#projects">View Projects</a>
            <a className="btn btn-ghost" href="/Apex-CV.pdf" download>Download CV</a>
            <a className="btn btn-link" href="#contact">Contact <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>

      <a className="scroll-cue" href="#about" aria-label="Scroll to About">
        <span />
      </a>
    </section>
  );
}
