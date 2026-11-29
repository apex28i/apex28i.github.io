"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "@/content";

/** Bit, the site robot. A small SVG companion in the corner that
    - follows the pointer with its eyes (or the scroll direction on touch screens),
    - greets each section once with a short line,
    - cheers when the email is copied or the CV is downloaded,
    - leans when you scroll fast and dozes off when the page is left alone,
    - opens the command menu when clicked.
    Mood and actions are written straight to data attributes, so React only re-renders for the bubble text.
    In lite mode and with reduced motion it stays still but keeps talking. */

type Line = keyof Content["ui"]["bot"];
const SECTIONS: [string, Line, string][] = [
  ["experience", "experience", "idle"],
  ["about", "about", "happy"],
  ["anatomy", "anatomy", "think"],
  ["skills", "skills", "think"],
  ["projects", "projects", "happy"],
  ["contact", "contact", "wave"],
];

export default function Bot({ c }: { c: Content }) {
  const t = c.ui.bot;
  const root = useRef<HTMLDivElement>(null);
  const look = useRef<SVGGElement>(null);
  const lean = useRef<HTMLSpanElement>(null);
  const [say, setSay] = useState<string>("");
  const [on, setOn] = useState(false);
  const hide = useRef(0);
  const moodT = useRef(0);

  const talk = useCallback((line: string, ms = 3600) => {
    setSay(line);
    setOn(true);
    clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setOn(false), ms);
  }, []);

  const mood = useCallback((m: string, ms = 2600) => {
    const el = root.current;
    if (!el) return;
    el.dataset.mood = m;
    clearTimeout(moodT.current);
    if (m !== "sleep") moodT.current = window.setTimeout(() => { el.dataset.mood = "idle"; }, ms);
  }, []);

  const actT = useRef(0);
  const act = useCallback((a: "jump" | "spin" | "wave") => {
    const el = root.current;
    if (!el) return;
    el.removeAttribute("data-act");
    void el.offsetWidth; // restart the animation if it is already running
    el.dataset.act = a;
    clearTimeout(actT.current);
    actT.current = window.setTimeout(() => el.removeAttribute("data-act"), a === "wave" ? 1900 : 900);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    const still = html.hasAttribute("data-lite") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    // Arrive, wave, say hello.
    later(() => {
      el.dataset.ready = "1";
      later(() => { act("wave"); mood("happy", 2200); talk(t.hi, 4200); }, still ? 0 : 700);
    }, still ? 300 : 1100);

    // Eyes: pointer on desktop, scroll direction on touch.
    let lx = 0, ly = 0, raf = 0;
    const setLook = (x: number, y: number) => {
      lx = x; ly = y;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (look.current) look.current.style.transform = `translate(${lx.toFixed(2)}px, ${ly.toFixed(2)}px)`;
      });
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.35);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      setLook((dx / d) * 4.2 * k, (dy / d) * 3 * k);
      poke();
    };

    // Scroll: lean when fast, glance in the scroll direction on touch.
    let lastY = window.scrollY, lastT = performance.now(), whoaAt = 0, settle = 0;
    const onScroll = () => {
      poke();
      const now = performance.now();
      const dy = window.scrollY - lastY;
      const v = dy / Math.max(16, now - lastT); // px per ms
      lastY = window.scrollY;
      lastT = now;
      if (still) return;
      if (!fine) setLook(0, Math.sign(dy) * 2.6);
      const deg = Math.max(-14, Math.min(14, v * 4));
      if (lean.current) lean.current.style.transform = `rotate(${deg}deg)`;
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (lean.current) lean.current.style.transform = "";
        if (!fine) setLook(0, 0);
      }, 180);
      if (Math.abs(v) > 6 && now - whoaAt > 15000) {
        whoaAt = now;
        mood("whoa", 1400);
        talk(t.whoa, 1800);
      }
    };

    // Doze off after a while with nothing happening.
    let lastPoke = Date.now(), asleep = false;
    function poke() {
      lastPoke = Date.now();
      if (asleep) {
        asleep = false;
        mood("happy", 1600);
        act("jump");
        talk(t.wake, 2200);
      }
    }
    const nap = window.setInterval(() => {
      if (!asleep && Date.now() - lastPoke > 30000 && !document.hidden) {
        asleep = true;
        setOn(false);
        mood("sleep");
      }
    }, 5000);

    // One line per section, the first time it shows up.
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target.id)) continue;
          seen.add(e.target.id);
          const s = SECTIONS.find((x) => x[0] === e.target.id);
          if (!s) continue;
          talk(t[s[1]]);
          if (s[2] === "wave") { act("wave"); mood("happy"); } else mood(s[2]);
        }
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );
    SECTIONS.forEach(([id]) => { const s = document.getElementById(id); if (s) io.observe(s); });

    // Cheer for the two things a visitor most likely came for.
    const cheer = (line: string) => { mood("happy", 2400); act("jump"); talk(line, 3000); };
    const onBot = (e: Event) => {
      const k = (e as CustomEvent<string>).detail;
      if (k === "copy") cheer(t.copied);
      if (k === "cv") cheer(t.cv);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('a[href$=".pdf"]')) cheer(t.cv);
    };

    if (fine && !still) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", poke);
    window.addEventListener("bot", onBot);
    document.addEventListener("click", onClick);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(nap);
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", poke);
      window.removeEventListener("bot", onBot);
      document.removeEventListener("click", onClick);
    };
  }, [t, talk, mood, act]);

  const hinted = useRef(false);
  const onEnter = () => {
    if (hinted.current) return;
    hinted.current = true;
    talk(t.hint, 2800);
  };
  const onPress = () => {
    act("spin");
    mood("happy", 1200);
    setOn(false);
    window.dispatchEvent(new Event("open-palette"));
  };

  return (
    <div className="bot" ref={root} data-mood="idle">
      <div className={`bot-say ${on ? "on" : ""}`} aria-hidden="true">{say}</div>
      <span className="bot-z" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
      <button type="button" className="bot-btn" aria-label={t.label} onClick={onPress} onPointerEnter={onEnter}>
        <span className="bot-act">
          <span className="bot-lean" ref={lean}>
            <span className="bot-float">
              <svg viewBox="0 0 100 124" width="100" height="124" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="bot-shell" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#34353B" />
                    <stop offset="1" stopColor="#1C1D21" />
                  </linearGradient>
                  <radialGradient id="bot-glow" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#F4DDB2" />
                    <stop offset="1" stopColor="#C9A978" />
                  </radialGradient>
                </defs>
                {/* antenna */}
                <line x1="50" y1="9" x2="50" y2="21" stroke="#5A5B62" strokeWidth="2.5" strokeLinecap="round" />
                <circle className="bot-led" cx="50" cy="8" r="4.2" fill="url(#bot-glow)" />
                {/* ears */}
                <rect x="11" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke="rgba(201,169,120,.45)" />
                <rect x="81" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke="rgba(201,169,120,.45)" />
                {/* head */}
                <rect x="18" y="20" width="64" height="50" rx="17" fill="url(#bot-shell)" stroke="rgba(201,169,120,.6)" strokeWidth="1.4" />
                <path d="M28 25 h30" stroke="rgba(255,255,255,.14)" strokeWidth="2" strokeLinecap="round" />
                <rect x="25" y="29" width="50" height="34" rx="12" fill="#0A0B0D" />
                <g ref={look} className="bot-look">
                  <g className="bot-eyes-open">
                    <rect className="bot-eye" x="35" y="38" width="9" height="13" rx="4.5" fill="#F2DFBC" />
                    <rect className="bot-eye" x="56" y="38" width="9" height="13" rx="4.5" fill="#F2DFBC" />
                  </g>
                  <g className="bot-eyes-happy" fill="none" stroke="#F2DFBC" strokeWidth="3" strokeLinecap="round">
                    <path d="M34.5 46 q5 -7 10 0" />
                    <path d="M55.5 46 q5 -7 10 0" />
                  </g>
                  <g className="bot-eyes-shut" fill="none" stroke="#F2DFBC" strokeWidth="2.6" strokeLinecap="round">
                    <path d="M35 45 q4.5 3 9 0" />
                    <path d="M56 45 q4.5 3 9 0" />
                  </g>
                  <g className="bot-eyes-wow" fill="none" stroke="#F2DFBC" strokeWidth="2.6">
                    <circle cx="39.5" cy="44.5" r="5" />
                    <circle cx="60.5" cy="44.5" r="5" />
                  </g>
                  <path className="bot-mouth" d="M45 55.5 q5 3.2 10 0" fill="none" stroke="#C9A978" strokeWidth="2.2" strokeLinecap="round" />
                  <ellipse className="bot-mouth-o" cx="50" cy="56.5" rx="2.6" ry="3" fill="#C9A978" />
                </g>
                <circle className="bot-blush" cx="30.5" cy="54" r="3" fill="#E29A86" />
                <circle className="bot-blush" cx="69.5" cy="54" r="3" fill="#E29A86" />
                {/* neck and body */}
                <rect x="43" y="69" width="14" height="6" rx="2" fill="#2A2B30" />
                <g className="bot-arm bot-arm-l"><rect x="17" y="77" width="9" height="22" rx="4.5" fill="url(#bot-shell)" stroke="rgba(201,169,120,.45)" /></g>
                <g className="bot-arm bot-arm-r"><rect x="74" y="77" width="9" height="22" rx="4.5" fill="url(#bot-shell)" stroke="rgba(201,169,120,.45)" /></g>
                <rect x="28" y="73" width="44" height="32" rx="12" fill="url(#bot-shell)" stroke="rgba(201,169,120,.6)" strokeWidth="1.4" />
                <circle className="bot-core" cx="50" cy="87" r="5" fill="url(#bot-glow)" />
                <path d="M37 97 h7 M56 97 h7" stroke="rgba(255,255,255,.16)" strokeWidth="2" strokeLinecap="round" />
                {/* thruster */}
                <path d="M42 104 h16 l-3 6 h-10 z" fill="#26272C" />
                <ellipse className="bot-flame" cx="50" cy="114.5" rx="4.2" ry="6" fill="url(#bot-glow)" />
              </svg>
            </span>
          </span>
        </span>
        <span className="bot-shadow" aria-hidden="true" />
      </button>
    </div>
  );
}
