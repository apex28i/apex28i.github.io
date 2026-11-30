"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Content } from "@/content";
import { goTo, downloadCv } from "@/lib/scroll";
import { PALETTE } from "./koki/text";
import type { Locale } from "@/content";

const koki = (cmd: string) => () => window.dispatchEvent(new CustomEvent("koki", { detail: { type: "cmd", cmd } }));

type Item = { id: string; label: string; hint: string; run: () => void };

export default function CommandPalette({ c, locale }: { c: Content; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const p = c.ui.palette;
  const n = c.ui.nav;
  const k10 = PALETTE[locale];

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setIdx(0);
    opener.current?.focus?.();
  }, []);

  const items = useMemo<Item[]>(() => {
    const k = c.contact;
    const sec = (id: string, label: string): Item => ({ id, label: `${p.go} ${label}`, hint: p.section, run: () => goTo(`#${id}`) });
    return [
      sec("about", n.about),
      sec("anatomy", n.anatomy),
      sec("skills", c.ui.skills.kicker.split("/ ")[1] ?? "Skills"),
      sec("projects", n.projects),
      sec("experience", c.ui.experience.kicker.split("/ ")[1] ?? "Experience"),
      sec("contact", n.contact),
      { id: "cv", label: p.cv, hint: "PDF", run: downloadCv },
      { id: "copy", label: p.copy, hint: k.email, run: () => { navigator.clipboard?.writeText(k.email).then(() => window.dispatchEvent(new CustomEvent("koki", { detail: { type: "copy" } }))); } },
      { id: "mail", label: p.mail, hint: p.mailHint, run: () => { window.location.href = `mailto:${k.email}`; } },
      { id: "gh", label: p.gh, hint: "apex28i", run: () => { window.open(k.github, "_blank", "noopener,noreferrer"); } },
      { id: "li", label: p.li, hint: "apex28dev", run: () => { window.open(k.linkedin, "_blank", "noopener,noreferrer"); } },
      { id: "lang", label: p.lang, hint: n.lang, run: () => { window.location.href = n.langHref; } },
      { id: "k-move", label: k10.move, hint: k10.moveHint, run: koki("move") },
      { id: "k-dance", label: k10.dance, hint: k10.group, run: koki("dance") },
      { id: "k-follow", label: k10.follow, hint: k10.group, run: koki("follow") },
      { id: "k-star", label: k10.star, hint: "⭐", run: koki("star") },
      { id: "k-sound", label: k10.sound, hint: "🔊", run: koki("sound") },
      { id: "k-nap", label: k10.nap, hint: "zZz", run: koki("nap") },
      { id: "k-hide", label: k10.hide, hint: k10.group, run: koki("hide") },
    ];
  }, [c, p, n, k10]);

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
        setOpen((o) => { if (o) close(); return false; });
      }
    };
    const onOpen = () => { opener.current = document.activeElement as HTMLElement; setOpen(true); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, [close]);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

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
      <div className="cmd" role="dialog" aria-modal="true" aria-label={p.label}>
        <input
          ref={input}
          className="cmd-input"
          placeholder={p.placeholder}
          value={q}
          onChange={(e) => { setQ(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, shown.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
            else if (e.key === "Enter") { e.preventDefault(); run(shown[idx]); }
            else if (e.key === "Tab") e.preventDefault();
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={shown[idx] ? `cmd-${shown[idx].id}` : undefined}
        />
        <ul id="cmd-list" role="listbox" className="cmd-list">
          {shown.length === 0 && <li className="cmd-empty">{p.empty}</li>}
          {shown.map((it, i) => (
            <li key={it.id} id={`cmd-${it.id}`} role="option" aria-selected={i === idx} className={`cmd-item ${i === idx ? "sel" : ""}`} onMouseEnter={() => setIdx(i)} onClick={() => run(it)}>
              <span>{it.label}</span>
              <span className="cmd-hint" dir="ltr">{it.hint}</span>
            </li>
          ))}
        </ul>
        <div className="cmd-foot"><span>{p.nav}</span><span>{p.select}</span><span>{p.close}</span></div>
      </div>
    </div>
  );
}
