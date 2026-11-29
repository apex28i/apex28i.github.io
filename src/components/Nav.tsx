"use client";
import { useEffect, useState } from "react";

const links = [
  ["About", "#about"],
  ["How I build", "#anatomy"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Contact", "#contact"],
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mac, setMac] = useState(false);
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""} ${open ? "nav-open" : ""}`}>
      <div className="nav-inner">
        <a href="#top" className="brand" aria-label="Apex, back to top">
          <span className="brand-mark" aria-hidden="true" />
          Apex
        </a>
        <nav aria-label="Primary" className="nav-links">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <button
            type="button"
            className="kbd-btn"
            onClick={() => { setOpen(false); window.dispatchEvent(new Event("open-palette")); }}
            aria-label="Open command menu"
          >
            <kbd>{mac ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>
          </button>
          <a className="btn btn-sm btn-ghost" href="/Apex-CV.pdf" download>Download CV</a>
        </nav>
        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span />
        </button>
      </div>
    </header>
  );
}
