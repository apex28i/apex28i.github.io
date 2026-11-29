"use client";
import { useEffect, useState } from "react";
import type { Content } from "@/content";

export default function Nav({ c }: { c: Content }) {
  const n = c.ui.nav;
  const links = [
    [n.about, "#about"],
    [n.anatomy, "#anatomy"],
    [n.projects, "#projects"],
    [n.experience, "#experience"],
    [n.contact, "#contact"],
  ] as const;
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
        <a href="#top" className="brand" aria-label={n.top}>
          <span className="brand-mark" aria-hidden="true" />
          Zuhair Saleh
        </a>
        <nav aria-label="Primary" className="nav-links">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a className="lang" href={n.langHref} hrefLang={n.langHref === "/" ? "en" : "ar"} aria-label={n.langName}>{n.lang}</a>
          <button
            type="button"
            className="kbd-btn"
            onClick={() => { setOpen(false); window.dispatchEvent(new Event("open-palette")); }}
            aria-label={n.palette}
          >
            <kbd>{mac ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>
          </button>
          <a className="btn btn-sm btn-ghost" href="/Zuhair-Saleh-CV.pdf" download>{n.cv}</a>
        </nav>
        <button className="nav-toggle" aria-expanded={open} aria-label={open ? n.menuClose : n.menuOpen} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}
