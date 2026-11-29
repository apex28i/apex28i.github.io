"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import data from "@/content/data.json";

type Item = { id: string; label: string; hint: string; run: () => void };

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setIdx(0);
    opener.current?.focus?.();
  }, []);

  const items = useMemo<Item[]>(() => {
    const go = (hash: string) => () => {
      window.location.hash = hash;
    };
    const c = data.contact;
    return [
      { id: "about", label: "Go to About", hint: "Section", run: go("about") },
      { id: "anatomy", label: "Go to How I build", hint: "Section", run: go("anatomy") },
      { id: "skills", label: "Go to Skills", hint: "Section", run: go("skills") },
      { id: "projects", label: "Go to Projects", hint: "Section", run: go("projects") },
      { id: "experience", label: "Go to Experience", hint: "Section", run: go("experience") },
      { id: "contact", label: "Go to Contact", hint: "Section", run: go("contact") },
      { id: "cv", label: "Download CV", hint: "PDF", run: () => { const a = document.createElement("a"); a.href = "/Apex-CV.pdf"; a.download = "Apex-CV.pdf"; a.click(); } },
      { id: "copy", label: "Copy email address", hint: c.email, run: () => { navigator.clipboard?.writeText(c.email); } },
      { id: "mail", label: "Send an email", hint: "Opens mail app", run: () => { window.location.href = `mailto:${c.email}`; } },
      { id: "gh", label: "Open GitHub", hint: "apex28i", run: () => { window.open(c.github, "_blank", "noopener,noreferrer"); } },
      { id: "li", label: "Open LinkedIn", hint: "apex28dev", run: () => { window.open(c.linkedin, "_blank", "noopener,noreferrer"); } },
    ];
  }, []);

  const shown = items.filter((i) => (i.label + " " + i.hint).toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => {
          if (!o) opener.current = document.activeElement as HTMLElement;
          return !o;
        });
      } else if (e.key === "Escape") {
        setOpen((o) => (o ? (close(), false) : o));
      }
    };
    const onOpen = () => {
      opener.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, [close]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  if (!open) return null;

  const run = (it?: Item) => {
    if (!it) return;
    setOpen(false);
    setQ("");
    setIdx(0);
    it.run();
  };

  return (
    <div className="cmd-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="cmd" role="dialog" aria-modal="true" aria-label="Command menu">
        <input
          ref={input}
          className="cmd-input"
          placeholder="Type a command or search…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, shown.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
            else if (e.key === "Enter") { e.preventDefault(); run(shown[idx]); }
            else if (e.key === "Tab") { e.preventDefault(); }
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={shown[idx] ? `cmd-${shown[idx].id}` : undefined}
        />
        <ul id="cmd-list" role="listbox" className="cmd-list">
          {shown.length === 0 && <li className="cmd-empty">No results</li>}
          {shown.map((it, i) => (
            <li
              key={it.id}
              id={`cmd-${it.id}`}
              role="option"
              aria-selected={i === idx}
              className={`cmd-item ${i === idx ? "sel" : ""}`}
              onMouseEnter={() => setIdx(i)}
              onClick={() => run(it)}
            >
              <span>{it.label}</span>
              <span className="cmd-hint">{it.hint}</span>
            </li>
          ))}
        </ul>
        <div className="cmd-foot"><span>↑↓ navigate</span><span>↵ select</span><span>esc close</span></div>
      </div>
    </div>
  );
}
