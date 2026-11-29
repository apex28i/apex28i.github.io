"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content, Locale } from "@/content";
import { downloadCv } from "@/lib/scroll";

type Line = { kind: "in" | "out" | "dim" | "err" | "ok"; text: React.ReactNode };
const COMMANDS = ["help", "whoami", "about", "skills", "projects", "open", "stack", "experience", "contact", "cv", "lang", "clear", "echo", "sudo"];

/** A small working terminal. Commands are English; answers follow the page language. */
export default function Playground({ c, locale }: { c: Content; locale: Locale }) {
  const t = c.ui.term;
  const u = c.ui.playground;
  const [lines, setLines] = useState<Line[]>([{ kind: "dim", text: t.welcome }]);
  const [val, setVal] = useState("");
  const hist = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const body = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  const demoed = useRef(false);

  const print = (...ls: Line[]) => setLines((prev) => [...prev, ...ls].slice(-120));
  const out = (text: React.ReactNode, kind: Line["kind"] = "out"): Line => ({ kind, text });

  const run = useCallback((raw: string) => {
    const cmd = raw.trim();
    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    const echo: Line = { kind: "in", text: cmd };
    if (!cmd) { print(echo); return; }
    hist.current = [cmd, ...hist.current.filter((h) => h !== cmd)].slice(0, 30);
    hIdx.current = -1;
    const all = [...c.featured, ...c.other];
    switch (name.toLowerCase()) {
      case "help":
        print(echo, ...t.help.map(([k, v]) => out(<><b className="t-k">{k.padEnd(14, " ")}</b>{v}</>)));
        break;
      case "whoami":
        print(echo, out(<><b className="t-hl">Apex</b> · {c.title} · {c.positioning}</>));
        break;
      case "about":
        print(echo, out(c.statement));
        break;
      case "skills":
        print(echo, ...c.skills.map((g) => out(<><b className="t-k">{g.group}</b> {g.items.join(", ")}</>)));
        break;
      case "projects":
        print(
          echo,
          out(t.featured, "dim"),
          ...c.featured.map((p) => out(<><b className="t-hl">{p.id.padEnd(12, " ")}</b>{p.name} · {p.lead}</>)),
          out(t.other, "dim"),
          ...c.other.map((p) => out(<><b className="t-k">{p.id.padEnd(12, " ")}</b>{p.name}</>)),
          out(t.projectsHint, "dim")
        );
        break;
      case "open": {
        if (!arg) { print(echo, out(t.openUsage, "err")); break; }
        const p = all.find((x) => x.id.startsWith(arg) || x.name.toLowerCase().startsWith(arg) || (x.alt || "").toLowerCase().startsWith(arg));
        if (!p) { print(echo, out(t.noProject.replace("{x}", arg), "err")); break; }
        print(echo, out(<b className="t-hl">{p.name}{p.alt ? ` · ${p.alt}` : ""}</b>), out(p.summary), out(p.stack.join(" · "), "dim"));
        break;
      }
      case "stack":
        print(echo, ...c.anatomy.map((s, i) => out(<><b className="t-k">{String(i + 1).padStart(2, "0")} {s.label.padEnd(12, " ")}</b>{s.tags.join(" · ")}</>)));
        break;
      case "experience":
        print(echo, ...c.experience.map((e) => out(<><b className="t-hl">{e.company}</b> · {e.role}</>)));
        break;
      case "contact": {
        const k = c.contact;
        print(
          echo,
          out(<>email    <a href={`mailto:${k.email}`}>{k.email}</a></>),
          out(<>phone    <a href={`tel:${k.phone}`}>{k.phoneDisplay}</a></>),
          out(<>github   <a href={k.github} target="_blank" rel="noopener noreferrer">{k.github}</a></>),
          out(<>linkedin <a href={k.linkedin} target="_blank" rel="noopener noreferrer">{k.linkedin}</a></>)
        );
        break;
      }
      case "cv":
        print(echo, out(t.cv, "ok"));
        downloadCv();
        break;
      case "lang":
        print(echo, out(t.lang, "ok"));
        setTimeout(() => { window.location.href = c.ui.nav.langHref; }, 500);
        break;
      case "clear":
        setLines([]);
        break;
      case "echo":
        print(echo, out(args.join(" ")));
        break;
      case "sudo":
        if (arg === "hire-me" || arg === "hire me") {
          print(echo, out(t.hire, "ok"));
          setTimeout(() => { window.location.href = `mailto:${c.contact.email}?subject=Opportunity`; }, 900);
        } else print(echo, out(t.notFound.replace("{x}", cmd), "err"));
        break;
      default:
        print(echo, out(t.notFound.replace("{x}", name), "err"));
    }
  }, [c, t]);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  // When the terminal first comes into view, it types "whoami" by itself.
  useEffect(() => {
    const el = section.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || demoed.current) return;
      demoed.current = true;
      io.disconnect();
      if (document.documentElement.getAttribute("data-motion") === "reduce") { run("whoami"); return; }
      const word = "whoami";
      let i = 0;
      const id = setInterval(() => {
        i++;
        setVal(word.slice(0, i));
        if (i >= word.length) {
          clearInterval(id);
          setTimeout(() => { run(word); setVal(""); }, 350);
        }
      }, 90);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [run]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { run(val); setVal(""); }
    else if (e.key === "ArrowUp") {
      e.preventDefault();
      const n = Math.min(hIdx.current + 1, hist.current.length - 1);
      if (n >= 0) { hIdx.current = n; setVal(hist.current[n]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const n = hIdx.current - 1;
      hIdx.current = Math.max(n, -1);
      setVal(n >= 0 ? hist.current[n] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const m = COMMANDS.filter((k) => k.startsWith(val.trim().toLowerCase()));
      if (m.length === 1) setVal(m[0] + (m[0] === "open" ? " " : ""));
      else if (m.length > 1) print({ kind: "dim", text: m.join("  ") });
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <section id="playground" className="section" ref={section}>
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{u.kicker}</p>
          <h2 className="h2">{u.title}</h2>
          <p className="lede">{u.lede}</p>
        </div>
        <div className="term reveal" data-reveal data-cursor={locale === "ar" ? "اكتب" : "Type"} onClick={() => inputRef.current?.focus()}>
          <div className="term-bar" aria-hidden="true">
            <i /><i /><i />
            <span>apex@portfolio: ~</span>
          </div>
          <div className="term-body" ref={body} dir="ltr" data-lenis-prevent role="log" aria-live="polite">
            {lines.map((l, i) => (
              <div key={i} className={`t-line t-${l.kind}`} dir="auto">
                {l.kind === "in" ? <><span className="t-prompt">❯</span> {l.text}</> : l.text}
              </div>
            ))}
            <div className="t-line t-input">
              <span className="t-prompt" aria-hidden="true">❯</span>
              <input
                ref={inputRef}
                value={val}
                onChange={(e) => setVal(e.target.value)}
                onKeyDown={onKey}
                placeholder={u.placeholder}
                aria-label={u.label}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
              />
            </div>
          </div>
          <div className="term-chips" dir="ltr">
            {["help", "projects", "stack", "open mabiaati", "contact", "sudo hire-me"].map((k) => (
              <button key={k} type="button" onClick={(e) => { e.stopPropagation(); run(k); }}>{k}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
