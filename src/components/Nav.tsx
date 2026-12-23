"use client";
import { useEffect, useState } from "react";
import type { Content } from "@/content";

export default function Nav({ c }: { c: Content }) {
  const n = c.ui.nav;
  const links = [
    [n.projects, "#projects"],
    [n.anatomy, "#anatomy"],
    [n.experience, "#experience"],
    [n.contact, "#contact"],
  ] as const;
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const other = n.langHref === "/" ? "en" : "ar";
  return (
    <header className={`nav ${open ? "open" : ""}`}>
      <div className="wrap nav-inner">
        <a href="#top" className="brand" aria-label={n.top}>{c.ui.brand}<i aria-hidden="true" /></a>
        <nav aria-label="Primary" className="nav-menu" id="menu">
          <div className="nav-links">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
            ))}
          </div>
          <a className="nav-lang" href={n.langHref} hrefLang={other} lang={other} aria-label={n.langName}>{n.lang}</a>
          <a className="btn btn-ink" href="/Zuhair-Saleh-CV.pdf" download>{n.cv}</a>
        </nav>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? n.menuClose : n.menuOpen} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
    </header>
  );
}
