"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "@/content";

/** Koki, the site robot. An SVG companion that
    - flies around on its own, keeping to the margins beside the content (the bottom edge on narrow screens),
    - can be dragged anywhere and does a trick when tapped (dance, wiggle, wink, backflip, jump),
    - follows the pointer with its eyes, winks and looks around when idle,
    - shows heart eyes when you rub the pointer over it,
    - greets each section once, cheers on email copy and CV download, leans on fast scrolls, naps when left alone.
    Position, mood and actions are written straight to the DOM; React only re-renders for the bubble text.
    In lite mode and with reduced motion it stays in its corner and does not animate, but still talks and can be dragged. */

type Bot = Content["ui"]["bot"];
type Line = Exclude<keyof Bot, "taps" | "label">;
type Act = "jump" | "wave" | "dance" | "wiggle" | "wink" | "flip" | "look";
const ACT_MS: Record<Act, number> = { jump: 900, wave: 1900, dance: 2750, wiggle: 700, wink: 750, flip: 950, look: 1700 };
const TRICKS: Act[] = ["dance", "wiggle", "wink", "flip", "jump"];

const SECTIONS: [string, Line, string, Act | null][] = [
  ["experience", "experience", "idle", null],
  ["about", "about", "happy", "wave"],
  ["anatomy", "anatomy", "think", null],
  ["skills", "skills", "think", "look"],
  ["projects", "projects", "happy", null],
  ["contact", "contact", "happy", "dance"],
];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export default function Bot({ c }: { c: Content }) {
  const t = c.ui.bot;
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const look = useRef<SVGGElement>(null);
  const lean = useRef<HTMLSpanElement>(null);
  const [say, setSay] = useState("");
  const [on, setOn] = useState(false);
  const hideT = useRef(0);
  const moodT = useRef(0);
  const actT = useRef(0);

  const talk = useCallback((line: string, ms = 3600) => {
    setSay(line);
    setOn(true);
    clearTimeout(hideT.current);
    hideT.current = window.setTimeout(() => setOn(false), ms);
  }, []);

  const mood = useCallback((m: string, ms = 2600) => {
    const el = root.current;
    if (!el) return;
    el.dataset.mood = m;
    clearTimeout(moodT.current);
    if (m !== "sleep" && m !== "idle") moodT.current = window.setTimeout(() => { el.dataset.mood = "idle"; }, ms);
  }, []);

  const act = useCallback((a: Act) => {
    const el = root.current;
    if (!el) return;
    el.removeAttribute("data-act");
    void el.offsetWidth; // restart if the same action is already running
    el.dataset.act = a;
    clearTimeout(actT.current);
    actT.current = window.setTimeout(() => el.removeAttribute("data-act"), ACT_MS[a]);
  }, []);

  useEffect(() => {
    const el = root.current;
    const b = btn.current;
    if (!el || !b) return;
    const html = document.documentElement;
    const rtl = document.querySelector(".site")?.getAttribute("dir") === "rtl";
    const still = html.hasAttribute("data-lite") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(fn, ms); timers.push(id); return id; };

    /* ── position ─────────────────────────────────────────── */
    const pos = { x: 0, y: 0 };
    let moving = false, flyT = 0;
    const size = () => ({ w: el.offsetWidth, h: el.offsetHeight });
    const vw = () => document.documentElement.clientWidth;
    const vh = () => window.innerHeight;
    const clamp = (x: number, y: number) => {
      const { w, h } = size();
      return { x: Math.max(8, Math.min(vw() - w - 8, x)), y: Math.max(70, Math.min(vh() - h - 8, y)) };
    };
    const place = (x: number, y: number) => {
      pos.x = x; pos.y = y;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const { w } = size();
      el.dataset.h = x + w / 2 < vw() / 2 ? "l" : "r";
      el.dataset.v = y < 190 ? "t" : "b";
    };
    const home = () => {
      const { w, h } = size();
      const m = vw() < 760 ? 12 : 24;
      return { x: rtl ? m : vw() - w - m, y: vh() - h - m };
    };
    const fly = (tx: number, ty: number, speed = 1) => {
      const to = clamp(tx, ty);
      const dx = to.x - pos.x, dy = to.y - pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return;
      const ms = Math.max(700, Math.min(2400, dist * 2.4)) / speed;
      el.style.transition = `transform ${ms}ms cubic-bezier(.45, .05, .3, 1)`;
      moving = true;
      el.dataset.moving = "1";
      if (lean.current) lean.current.style.transform = `rotate(${Math.max(-16, Math.min(16, dx / 25)).toFixed(1)}deg)`;
      setLook((dx / (dist || 1)) * 4, (dy / (dist || 1)) * 3);
      place(to.x, to.y);
      clearTimeout(flyT);
      flyT = later(() => {
        moving = false;
        el.removeAttribute("data-moving");
        el.style.transition = "";
        if (lean.current) lean.current.style.transform = "";
        setLook(0, 0);
      }, ms);
    };
    /** Somewhere to go that does not sit on the text: the side margins on wide screens, the bottom edge otherwise. */
    const spot = () => {
      const { w, h } = size();
      const wrap = document.querySelector<HTMLElement>("main .wrap");
      const W = vw(), H = vh();
      if (wrap && W >= 1000) {
        const r = wrap.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
        const left = r.left + pad, right = r.right - pad;
        const sides: [number, number][] = [];
        if (left - w - 16 >= 8) sides.push([8, left - w - 16]);
        if (W - right - w - 16 >= 8) sides.push([right + 16, W - w - 8]);
        if (sides.length) {
          const [a, z] = sides[Math.floor(Math.random() * sides.length)];
          return { x: rnd(a, z), y: rnd(110, H - h - 16) };
        }
      }
      return { x: rnd(8, W - w - 8), y: H - h - rnd(8, 40) };
    };

    /* ── eyes ─────────────────────────────────────────────── */
    let lx = 0, ly = 0, raf = 0;
    function setLook(x: number, y: number) {
      lx = x; ly = y;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (look.current) look.current.style.transform = `translate(${lx.toFixed(2)}px, ${ly.toFixed(2)}px)`;
      });
    }
    const onMove = (e: PointerEvent) => {
      poke();
      if (moving || dragging) return;
      const { w, h } = size();
      const dx = e.clientX - (pos.x + w / 2);
      const dy = e.clientY - (pos.y + h * 0.35);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      setLook((dx / d) * 4.2 * k, (dy / d) * 3 * k);
    };

    /* ── greet ────────────────────────────────────────────── */
    const start = home();
    place(start.x, vh() + 40);
    later(() => {
      el.dataset.ready = "1";
      if (still) place(start.x, start.y);
      else fly(start.x, start.y, 1.4);
      later(() => { act("wave"); mood("happy", 2400); talk(t.hi, 4600); }, still ? 0 : 900);
    }, still ? 200 : 1000);

    /* ── idle life: wander, wink, look around, a little dance ── */
    let hovering = false, dragging = false, asleep = false;
    const busy = () => hovering || dragging || asleep || moving || el.hasAttribute("data-act") || document.hidden;
    let lifeT = 0;
    const life = () => {
      lifeT = later(life, rnd(5200, 9000));
      if (still || busy()) return;
      const r = Math.random();
      if (r < 0.58) { const s = spot(); fly(s.x, s.y); }
      else if (r < 0.72) { act("wink"); mood("happy", 900); }
      else if (r < 0.86) act("look");
      else { act("dance"); mood("happy", ACT_MS.dance); }
    };
    later(life, 7000);

    /* ── scroll: lean when fast, glance in the scroll direction on touch ── */
    let lastY = window.scrollY, lastT = performance.now(), whoaAt = 0, settle = 0;
    const onScroll = () => {
      poke();
      const now = performance.now();
      const dy = window.scrollY - lastY;
      const v = dy / Math.max(16, now - lastT);
      lastY = window.scrollY;
      lastT = now;
      if (still || moving || dragging) return;
      if (!fine) setLook(0, Math.sign(dy) * 2.6);
      if (lean.current) lean.current.style.transform = `rotate(${Math.max(-14, Math.min(14, v * 4)).toFixed(1)}deg)`;
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (lean.current && !moving) lean.current.style.transform = "";
        if (!fine) setLook(0, 0);
      }, 180);
      if (Math.abs(v) > 6 && now - whoaAt > 15000) {
        whoaAt = now;
        mood("whoa", 1400);
        talk(t.whoa, 1800);
      }
    };

    /* ── nap after 30 s of nothing ─────────────────────────── */
    let lastPoke = Date.now();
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
      if (!asleep && !dragging && Date.now() - lastPoke > 30000 && !document.hidden) {
        asleep = true;
        setOn(false);
        mood("sleep");
      }
    }, 5000);

    /* ── sections ─────────────────────────────────────────── */
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target.id)) continue;
          seen.add(e.target.id);
          const s = SECTIONS.find((x) => x[0] === e.target.id);
          if (!s) continue;
          talk(t[s[1]]);
          mood(s[2], s[3] === "dance" ? ACT_MS.dance : 2600);
          if (s[3] && !still) act(s[3]);
        }
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );
    SECTIONS.forEach(([id]) => { const s = document.getElementById(id); if (s) io.observe(s); });

    /* ── cheers ───────────────────────────────────────────── */
    const cheer = (line: string) => { mood("happy", 2400); act("jump"); talk(line, 3000); };
    const onBot = (e: Event) => {
      const k = (e as CustomEvent<string>).detail;
      if (k === "copy") cheer(t.copied);
      if (k === "cv") cheer(t.cv);
    };
    const onDocClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('a[href$=".pdf"]')) cheer(t.cv);
    };

    /* ── hover, petting, tap and drag ─────────────────────── */
    let rub = 0, loveAt = 0, hinted = false, tap = 0;
    let down: { x: number; y: number; ox: number; oy: number; id: number } | null = null;
    let wasDrag = false;
    const onEnter = () => {
      hovering = true;
      if (!hinted) { hinted = true; talk(t.hint, 2800); }
    };
    const onLeave = () => { hovering = false; rub = 0; };
    const onRub = (e: PointerEvent) => {
      if (down || e.pointerType !== "mouse") return;
      rub += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (rub > 320 && Date.now() - loveAt > 6000) {
        rub = 0;
        loveAt = Date.now();
        mood("love", 2600);
        if (!still) act("wiggle");
        talk(t.love, 2600);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y, id: e.pointerId };
      wasDrag = false;
    };
    const onDrag = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        dragging = true;
        wasDrag = true;
        b.setPointerCapture(e.pointerId);
        clearTimeout(flyT);
        moving = false;
        el.removeAttribute("data-moving");
        el.style.transition = "none";
        el.dataset.drag = "1";
        mood("whoa", 60000);
        talk(t.grab, 60000);
      }
      const p = clamp(down.ox + dx, down.oy + dy);
      if (lean.current) lean.current.style.transform = `rotate(${Math.max(-20, Math.min(20, e.movementX * 1.5)).toFixed(1)}deg)`;
      place(p.x, p.y);
    };
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      down = null;
      if (!dragging) return;
      dragging = false;
      el.removeAttribute("data-drag");
      el.style.transition = "";
      if (lean.current) lean.current.style.transform = "";
      mood("happy", 2200);
      if (!still) act("wiggle");
      talk(t.drop, 2400);
      lastPoke = Date.now();
    };
    const onClick = () => {
      if (wasDrag) { wasDrag = false; return; }
      poke();
      const a = TRICKS[tap % TRICKS.length];
      talk(t.taps[tap % t.taps.length], 2600);
      tap++;
      mood("happy", a === "dance" ? ACT_MS.dance : 1800);
      if (!still) act(a);
    };
    const onResize = () => { const p = clamp(pos.x, pos.y); place(p.x, p.y); };

    if (fine && !still) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", poke);
    window.addEventListener("resize", onResize);
    window.addEventListener("bot", onBot);
    document.addEventListener("click", onDocClick);
    b.addEventListener("pointerenter", onEnter);
    b.addEventListener("pointerleave", onLeave);
    b.addEventListener("pointermove", onRub);
    b.addEventListener("pointerdown", onDown);
    b.addEventListener("pointermove", onDrag);
    b.addEventListener("pointerup", onUp);
    b.addEventListener("pointercancel", onUp);
    b.addEventListener("click", onClick);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(lifeT);
      clearInterval(nap);
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", poke);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("bot", onBot);
      document.removeEventListener("click", onDocClick);
      b.removeEventListener("pointerenter", onEnter);
      b.removeEventListener("pointerleave", onLeave);
      b.removeEventListener("pointermove", onRub);
      b.removeEventListener("pointerdown", onDown);
      b.removeEventListener("pointermove", onDrag);
      b.removeEventListener("pointerup", onUp);
      b.removeEventListener("pointercancel", onUp);
      b.removeEventListener("click", onClick);
    };
  }, [t, talk, mood, act]);

  return (
    <div className="bot" ref={root} data-mood="idle">
      <div className={`bot-say ${on ? "on" : ""}`} aria-hidden="true">{say}</div>
      <span className="bot-fx bot-z" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
      <span className="bot-fx bot-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>
      <span className="bot-fx bot-hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
      <button type="button" ref={btn} className="bot-btn" aria-label={t.label}>
        <span className="bot-act">
          <span className="bot-lean" ref={lean}>
            <span className="bot-float">
              <svg viewBox="0 0 100 124" width="100" height="124" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="bot-shell" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#36373D" />
                    <stop offset="1" stopColor="#1C1D21" />
                  </linearGradient>
                  <radialGradient id="bot-glow" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#F6E2BC" />
                    <stop offset="1" stopColor="#C9A978" />
                  </radialGradient>
                </defs>
                <g className="bot-arm bot-arm-l"><rect x="17" y="77" width="9" height="22" rx="4.5" fill="url(#bot-shell)" stroke="rgba(201,169,120,.45)" /><circle cx="21.5" cy="99" r="4" fill="#C9A978" /></g>
                <g className="bot-arm bot-arm-r"><rect x="74" y="77" width="9" height="22" rx="4.5" fill="url(#bot-shell)" stroke="rgba(201,169,120,.45)" /><circle cx="78.5" cy="99" r="4" fill="#C9A978" /></g>
                {/* body */}
                <rect x="43" y="68" width="14" height="7" rx="2" fill="#2A2B30" />
                <rect x="28" y="73" width="44" height="32" rx="12" fill="url(#bot-shell)" stroke="rgba(201,169,120,.6)" strokeWidth="1.4" />
                <circle className="bot-core" cx="50" cy="86" r="5" fill="url(#bot-glow)" />
                <text x="50" y="100" textAnchor="middle" fontSize="5.2" fontWeight="700" letterSpacing=".6" fill="rgba(201,169,120,.75)" fontFamily="ui-monospace, monospace">K-10</text>
                <path d="M42 104 h16 l-3 6 h-10 z" fill="#26272C" />
                <ellipse className="bot-flame" cx="50" cy="114.5" rx="4.2" ry="6" fill="url(#bot-glow)" />
                {/* head */}
                <g className="bot-head">
                  <line x1="50" y1="9" x2="50" y2="21" stroke="#5A5B62" strokeWidth="2.5" strokeLinecap="round" />
                  <circle className="bot-led" cx="50" cy="8" r="4.2" fill="url(#bot-glow)" />
                  <rect x="11" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke="rgba(201,169,120,.45)" />
                  <rect x="81" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke="rgba(201,169,120,.45)" />
                  <rect x="18" y="20" width="64" height="50" rx="17" fill="url(#bot-shell)" stroke="rgba(201,169,120,.6)" strokeWidth="1.4" />
                  <path d="M28 25 h30" stroke="rgba(255,255,255,.14)" strokeWidth="2" strokeLinecap="round" />
                  <rect x="25" y="29" width="50" height="34" rx="12" fill="#0A0B0D" />
                  <g ref={look} className="bot-look">
                    <g className="bot-eyes-open">
                      <rect className="bot-eye bot-eye-l" x="35" y="38" width="9" height="13" rx="4.5" fill="#F2DFBC" />
                      <rect className="bot-eye bot-eye-r" x="56" y="38" width="9" height="13" rx="4.5" fill="#F2DFBC" />
                      <circle cx="41.5" cy="41" r="1.6" fill="#fff" opacity=".85" />
                      <circle cx="62.5" cy="41" r="1.6" fill="#fff" opacity=".85" />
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
                    <g className="bot-eyes-love" fill="#EF8B7E">
                      <path d="M39.5 50 L34.6 45.1 A2.95 2.95 0 0 1 39.5 41.9 A2.95 2.95 0 0 1 44.4 45.1 Z" />
                      <path d="M60.5 50 L55.6 45.1 A2.95 2.95 0 0 1 60.5 41.9 A2.95 2.95 0 0 1 65.4 45.1 Z" />
                    </g>
                    <path className="bot-mouth" d="M44.5 55 q5.5 4.2 11 0" fill="none" stroke="#C9A978" strokeWidth="2.2" strokeLinecap="round" />
                    <path className="bot-mouth-big" d="M44 54.5 h12 q-1 5.5 -6 5.5 q-5 0 -6 -5.5 z" fill="#C9A978" />
                    <ellipse className="bot-mouth-o" cx="50" cy="56.5" rx="2.6" ry="3" fill="#C9A978" />
                  </g>
                  <circle className="bot-blush" cx="30.5" cy="54" r="3.2" fill="#E29A86" />
                  <circle className="bot-blush" cx="69.5" cy="54" r="3.2" fill="#E29A86" />
                </g>
              </svg>
            </span>
          </span>
        </span>
        <span className="bot-shadow" aria-hidden="true" />
      </button>
    </div>
  );
}
