"use client";
import "./koki.css";
import { useEffect, useRef, useState } from "react";
import KokiSvg from "./KokiSvg";
import { MOVES, MOVE, type Face, type Move } from "./moves";
import { T, pick, fill, type Lang, type Pool } from "./text";
import { beep, soundOn, setSound } from "./sound";

/** Koki, the site robot (level 10).
    Everything runs in one effect and writes straight to the DOM (data attributes and transforms);
    React only re-renders for the speech bubble. All motion is CSS transform/opacity.
    Lite mode and reduced motion: no roaming and no animation, but he still talks, changes faces and can be dragged. */

type Props = { hat?: string; wear?: string; hold?: string; neck?: string };
const PROP_KEYS = ["hat", "wear", "hold", "neck"] as const;
const MOTION_KEYS = ["b", "hd", "a", "fx"] as const;

// eyes, mouth, brow, blush
const FACES: Record<Face, [string, string, string?, 1?]> = {
  idle: ["open", "smile"], happy: ["happy", "big", undefined, 1], laugh: ["laugh", "big", undefined, 1], love: ["love", "big", undefined, 1],
  wow: ["wow", "o"], think: ["open", "smirk"], sleep: ["shut", "flat"], sad: ["open", "frown", "sad"], dizzy: ["dizzy", "wavy"],
  cool: ["open", "smirk"], star: ["star", "big"], angry: ["open", "flat", "angry"], bored: ["half", "flat"], sleepy: ["half", "o"],
  blep: ["happy", "tongue", undefined, 1], wink: ["wink", "smirk"], shy: ["happy", "smile", undefined, 1],
};

const SECTIONS = ["top", "experience", "about", "anatomy", "skills", "projects", "contact"];
const COSTUME: Record<string, Props> = {
  experience: { neck: "tie" }, about: { hold: "book" }, anatomy: { wear: "glasses" },
  skills: { hold: "wrench" }, projects: { hold: "magnifier" }, contact: { hold: "envelope" },
};
const SECTION_FACE: Record<string, Face> = { top: "happy", experience: "cool", about: "shy", anatomy: "think", skills: "think", projects: "star", contact: "happy" };
const SEATS = ".show-panel, .skill-card, .xp, .contact-cta, .hero-facts, .idx-side, .footer-top";
const HOVERS: [string, string][] = [
  ['a[href$=".pdf"]', "cv"], [".hp", "phone"], [".show-tab", "tab"], [".skill-card", "skill"], [".xp", "xp"],
  ['a[href^="mailto:"], .contact-cta .btn-ghost', "email"], ['a[href*="github.com"]', "github"], ['a[href*="linkedin.com"]', "linkedin"],
  [".lang", "lang"], [".idx-row", "index"], [".chips li", "chip"], [".nav-links a", "nav"],
];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

export default function Koki({ lang }: { lang: Lang }) {
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const look = useRef<SVGGElement>(null);
  const lean = useRef<HTMLSpanElement>(null);
  const starRef = useRef<HTMLButtonElement>(null);
  const [say, setSay] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = root.current, b = btn.current, starEl = starRef.current;
    if (!el || !b || !starEl) return;
    const html = document.documentElement;
    const still = html.hasAttribute("data-lite") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const rtl = document.querySelector(".site")?.getAttribute("dir") === "rtl";

    /* ── housekeeping ── */
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    const cancel = (id: number) => { clearTimeout(id); timers.delete(id); };
    const offs: (() => void)[] = [];
    const listen = <K extends string>(t: EventTarget, type: K, fn: (e: never) => void, o?: AddEventListenerOptions) => {
      t.addEventListener(type, fn as EventListener, o);
      offs.push(() => t.removeEventListener(type, fn as EventListener, o));
    };
    const vw = () => document.documentElement.clientWidth;
    const vh = () => window.innerHeight;
    const size = () => ({ w: el.offsetWidth, h: el.offsetHeight });
    const now = () => Date.now();

    /* ── memory ── */
    const seen = new Set<number>(JSON.parse(store.get("koki.seen") || "[]"));
    let stars = Number(store.get("koki.stars") || 0);
    let hidden = store.get("koki.hidden") === "1";
    let visits = Number(store.get("koki.visits") || 0);
    try {
      if (!sessionStorage.getItem("koki.session")) { sessionStorage.setItem("koki.session", "1"); visits++; store.set("koki.visits", String(visits)); }
    } catch { /* private mode */ }
    const hour = new Date().getHours();
    const night = hour >= 22 || hour < 5;
    const morning = hour >= 5 && hour < 11;

    /* ── talking ── */
    let hideT = 0, talkUntil = 0, talkPrio = 0, lastTalk = 0;
    const L = (pool: Pool, vars: Record<string, string | number> = {}) => pick(pool, lang, vars);
    const talk = (text: string, ms = 3400, prio = 1) => {
      if (hidden) return false;
      if (now() < talkUntil && prio < talkPrio) return false;
      setSay(text);
      setOn(true);
      talkUntil = now() + ms;
      talkPrio = prio;
      lastTalk = now();
      cancel(hideT);
      hideT = later(() => { setOn(false); talkPrio = 0; }, ms);
      if (prio >= 2) beep("talk");
      return true;
    };

    /* ── face and props ── */
    let baseFace: Face = "idle", faceT = 0;
    const face = (f: Face, ms?: number) => {
      const [eyes, mouth, brow, blush] = FACES[f];
      el.dataset.mood = f;
      el.dataset.eyes = eyes;
      el.dataset.mouth = mouth;
      if (brow) el.dataset.brow = brow; else el.removeAttribute("data-brow");
      if (blush) el.dataset.blush = ""; else el.removeAttribute("data-blush");
      cancel(faceT);
      if (ms) faceT = later(() => face(baseFace), ms);
    };
    let baseP: Props = {}, secP: Props = {}, moveP: Props = {};
    const applyProps = () => {
      for (const k of PROP_KEYS) {
        const v = moveP[k] ?? secP[k] ?? baseP[k];
        if (v) el.dataset[k] = v; else el.removeAttribute(`data-${k}`);
      }
    };
    const setBase = () => {
      baseP = { hat: stars >= 5 ? "crown" : night ? "night" : undefined, hold: baseP.hold };
      applyProps();
    };

    /* ── moves ── */
    let playing = false, playT = 0;
    const stop = () => { MOTION_KEYS.forEach((k) => el.removeAttribute(`data-${k}`)); moveP = {}; applyProps(); playing = false; };
    const perform = (mv: Move) => {
      cancel(playT);
      MOTION_KEYS.forEach((k) => el.removeAttribute(`data-${k}`));
      void el.offsetWidth; // restart CSS animations
      el.style.setProperty("--ms", `${mv.ms}ms`);
      for (const k of MOTION_KEYS) { const v = mv[k]; if (v) el.dataset[k] = v; }
      moveP = { hat: mv.hat, wear: mv.wear, hold: mv.hold, neck: mv.neck };
      applyProps();
      face(mv.face ?? "happy", mv.ms);
      playing = true;
      playT = later(stop, mv.ms);
      beep(mv.b === "jump" || mv.b === "rocket" || mv.b === "flip" ? "jump" : mv.face === "sad" ? "sad" : "happy");
    };
    const play = (i: number) => {
      wake(false);
      perform(MOVES[i]);
      if (!seen.has(i)) { seen.add(i); store.set("koki.seen", JSON.stringify([...seen])); }
    };
    const byName = (n: string) => play(MOVE[n]);
    /** A random move, never one of the last dozen. */
    const recent: number[] = [];
    const randomMove = () => {
      let i = 0;
      do { i = Math.floor(Math.random() * MOVES.length); } while (recent.includes(i));
      recent.push(i);
      if (recent.length > 12) recent.shift();
      return i;
    };
    const nextTrick = () => {
      play(randomMove());
      const r = Math.random();
      if (r < 0.35) talk(L(T.tapExtra), 2000);
      else if (r < 0.75) later(() => talk(chat(), 4800, 2), 500);
    };

    /* ── chatter: mostly about Zuhair, picked from shuffled decks so lines do not repeat until a pool is used up ── */
    const decks = new Map<Pool, Pool>();
    const deal = (pool: Pool, vars: Record<string, string | number> = {}) => {
      let d = decks.get(pool);
      if (!d || !d.length) { d = [...pool].sort(() => Math.random() - 0.5); decks.set(pool, d); }
      return fill(d.pop()![lang], vars);
    };
    let currentSec = "top";
    const SECTION_POOL: Record<string, Pool> = { experience: T.zXp, projects: T.zWork, skills: T.zStack, anatomy: T.zStack, contact: T.zPitch, about: T.zAbout, top: T.zAbout };
    function chat() {
      const r = Math.random();
      if (r < 0.16) {
        const pool = night && Math.random() < 0.3 ? T.museNight : morning && Math.random() < 0.25 ? T.museMorning : T.muse;
        return deal(pool, { y: stars, z: Math.max(1, Math.round(scrolled / vh())) });
      }
      if (r < 0.6) return deal(SECTION_POOL[currentSec] ?? T.zAbout);
      const mix = Math.random();
      return deal(mix < 0.4 ? T.zPitch : mix < 0.7 ? T.zWork : mix < 0.85 ? T.zAbout : T.zXp);
    }

    /* ── position and travel ── */
    const pos = { x: 0, y: 0 };
    let moving = false, flyT = 0;
    const clamp = (x: number, y: number) => {
      const { w, h } = size();
      return { x: Math.max(6, Math.min(vw() - w - 6, x)), y: Math.max(64, Math.min(vh() - h - 6, y)) };
    };
    const place = (x: number, y: number) => {
      pos.x = x; pos.y = y;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (moving) return; // mid-flight: sideLoop tracks the real position
      const { w } = size();
      el.dataset.h = x + w / 2 < vw() / 2 ? "l" : "r";
      el.dataset.v = y < 190 ? "t" : "b";
    };
    const setPose = (p: string) => { el.dataset.pose = p; };
    const home = () => {
      const { w, h } = size();
      const m = vw() < 760 ? 12 : 24;
      return { x: rtl ? m : vw() - w - m, y: vh() - h - m };
    };
    /** Travel to a point: flies, or walks when the trip is along the bottom edge. Returns the duration. */
    const go = (tx: number, ty: number, speed = 1, raw = false) => {
      const to = raw ? { x: tx, y: ty } : clamp(tx, ty);
      const dx = to.x - pos.x, dy = to.y - pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return 0;
      if (still) { place(to.x, to.y); return 0; }
      const walk = Math.abs(dy) < 24 && to.y > vh() - size().h - 60 && dist < 520;
      const ms = (walk ? Math.max(1200, dist * 7) : Math.max(1100, Math.min(4200, dist * 3.4))) / speed;
      el.style.transition = `transform ${ms}ms ${walk ? "linear" : "cubic-bezier(.45, .05, .3, 1)"}`;
      moving = true;
      el.dataset.moving = "";
      setPose(walk ? "walk" : "fly");
      if (lean.current && !walk) lean.current.style.transform = `rotate(${Math.max(-16, Math.min(16, dx / 25)).toFixed(1)}deg)`;
      setLook((dx / (dist || 1)) * 4, (dy / (dist || 1)) * 3);
      place(to.x, to.y);
      cancel(flyT);
      flyT = later(() => {
        moving = false;
        el.removeAttribute("data-moving");
        el.style.transition = "";
        place(pos.x, pos.y); // same spot; refreshes the bubble side now that he has landed
        if (el.dataset.pose === "walk") setPose("fly");
        if (lean.current) lean.current.style.transform = "";
        setLook(0, 0);
      }, ms);
      return ms;
    };
    /** Somewhere to go that does not cover the text: the side margins on wide screens, the bottom edge otherwise. */
    const spot = () => {
      const { w, h } = size();
      const wrap = document.querySelector<HTMLElement>("main .wrap");
      const W = vw(), H = vh();
      if (wrap && W >= 1000) {
        const r = wrap.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
        const left = r.left + pad, right = r.right - pad;
        const sides: [number, number][] = [];
        if (left - w - 16 >= 6) sides.push([6, left - w - 16]);
        if (W - right - w - 16 >= 6) sides.push([right + 16, W - w - 6]);
        if (sides.length) {
          const [a, z] = sides[Math.floor(Math.random() * sides.length)];
          return { x: rnd(a, z), y: rnd(110, H - h - 16) };
        }
      }
      return { x: rnd(6, W - w - 6), y: H - h - 8 };
    };

    /* ── eyes ── */
    let lx = 0, ly = 0, raf = 0;
    function setLook(x: number, y: number) {
      lx = x; ly = y;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (look.current) look.current.style.transform = `translate(${lx.toFixed(2)}px, ${ly.toFixed(2)}px)`;
      });
    }
    const lookAt = (cx: number, cy: number) => {
      const { w, h } = size();
      const dx = cx - (pos.x + w / 2), dy = cy - (pos.y + h * 0.35);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      setLook((dx / d) * 4.2 * k, (dy / d) * 3 * k);
    };

    /* ── sitting on things ── */
    let seat: { el: HTMLElement; dx: number } | null = null, seatUntil = 0, seatRaf = 0;
    const seatY = (r: DOMRect) => r.top - size().w * 1.04; // body rests on the edge, legs hang over it
    const standUp = () => { seat = null; if (el.dataset.pose === "sit") setPose("fly"); };
    const sit = () => {
      const { w } = size();
      const H = vh();
      const options = Array.from(document.querySelectorAll<HTMLElement>(SEATS)).filter((s) => {
        const r = s.getBoundingClientRect();
        return r.width > w * 1.6 && r.top > 150 && r.top < H - 120;
      });
      if (!options.length) return false;
      const s = options[Math.floor(Math.random() * options.length)];
      const r = s.getBoundingClientRect();
      const dx = rnd(12, r.width - w - 12);
      const ms = go(r.left + dx, seatY(r), 1, true);
      later(() => {
        const r2 = s.getBoundingClientRect();
        if (r2.top < 120 || r2.top > H - 60) return;
        seat = { el: s, dx };
        seatUntil = now() + rnd(9000, 16000);
        setPose("sit");
        el.style.transition = "transform .25s ease-out";
        place(r2.left + dx, seatY(r2));
        later(() => { if (seat) el.style.transition = "none"; }, 260);
        if (Math.random() < 0.6) talk(L(T.sit), 2600);
      }, ms + 30);
      return true;
    };
    const followSeat = () => {
      seatRaf = 0;
      if (!seat) return;
      const r = seat.el.getBoundingClientRect();
      const y = seatY(r);
      if (y < 60 || y > vh() - size().h + 10) {
        standUp();
        const s = spot();
        go(s.x, s.y);
        return;
      }
      place(r.left + seat.dx, y);
    };

    /* ── follow mode ── */
    let following = false, fRaf = 0, px = vw() / 2, py = vh() / 2;
    const followTick = () => {
      fRaf = 0;
      if (!following) return;
      const { h } = size();
      const t = clamp(px + 22, py + 14 - h * 0.2);
      const dx = t.x - pos.x, dy = t.y - pos.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.6) { if (lean.current) lean.current.style.transform = ""; return; }
      place(pos.x + dx * 0.1, pos.y + dy * 0.1);
      if (lean.current) lean.current.style.transform = `rotate(${Math.max(-18, Math.min(18, dx / 6)).toFixed(1)}deg)`;
      lookAt(px, py);
      fRaf = requestAnimationFrame(followTick);
    };
    const wakeFollow = () => { if (following && !fRaf) fRaf = requestAnimationFrame(followTick); };
    const setFollow = (v: boolean) => {
      following = v;
      standUp();
      cancel(flyT);
      moving = false;
      el.removeAttribute("data-moving");
      if (v) {
        el.style.transition = "none";
        setPose("follow");
        face("happy", 1600);
        talk(L(T.follow), 3200, 2);
        wakeFollow();
      } else {
        setPose("fly");
        el.style.transition = "";
        if (lean.current) lean.current.style.transform = "";
        talk(L(T.unfollow), 2400, 2);
      }
    };

    /* ── sleep ── */
    let lastPoke = now(), asleep = false, dreamed = false;
    function wake(say = true) {
      lastPoke = now();
      if (!asleep) return;
      asleep = false;
      baseFace = "idle";
      face("happy", 1400);
      if (say) { byName("Big stretch"); talk(L(T.wake), 2400, 2); }
    }
    const poke = () => wake();
    const sleep = () => {
      if (asleep || hidden) return;
      asleep = true;
      dreamed = false;
      setOn(false);
      baseFace = "sleep";
      face("sleep");
    };

    /* ── the star game ── */
    let starOn = false, starT = 0, nextStarAt = now() + 45000, chasing = false;
    const hideStar = () => { starOn = false; starEl.removeAttribute("data-on"); starEl.removeAttribute("data-caught"); };
    const spawnStar = () => {
      if (starOn || hidden) return;
      const { w } = size();
      let x = 0, y = 0;
      for (let i = 0; i < 12; i++) {
        x = rnd(30, vw() - 74); y = rnd(110, vh() - 120);
        if (Math.hypot(x - pos.x, y - pos.y) > 220 + w) break;
      }
      starEl.style.setProperty("--p", `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`);
      starEl.dataset.x = String(x);
      starEl.dataset.y = String(y);
      starEl.dataset.on = "";
      starOn = true;
      talk(L(T.starSpot), 2800, 2);
      face("star", 1600);
      cancel(starT);
      starT = later(() => { if (!chasing) { hideStar(); talk(L(T.starMiss), 2200); face("sad", 1600); } }, 14000);
    };
    const catchStar = () => {
      if (!starOn || chasing) return;
      chasing = true;
      cancel(starT);
      if (following) setFollow(false);
      standUp();
      const { w, h } = size();
      const x = Number(starEl.dataset.x), y = Number(starEl.dataset.y);
      const ms = go(x + 22 - w / 2, y + 22 - h * 0.3, 1.5);
      later(() => {
        starEl.dataset.caught = "";
        later(hideStar, 420);
        chasing = false;
        stars++;
        store.set("koki.stars", String(stars));
        beep("star");
        byName("Jump for joy");
        talk(L(T.starGot, { n: stars }), 2800, 3);
        if (stars === 5) { setBase(); later(() => { byName("King Koki"); talk(L(T.starCrown), 3600, 3); }, 2900); }
      }, ms + 40);
    };

    /* ── greeting ── */
    const start = home();
    place(start.x, vh() + 40);
    setPose("fly");
    face("idle");
    if (morning) baseP.hold = "coffee";
    setBase();
    if (hidden) el.dataset.hidden = "";
    later(() => {
      el.dataset.ready = "";
      go(start.x, start.y, 1.4);
      later(() => {
        byName("Hello wave");
        talk(L(T.hello), 4400, 3);
        later(() => {
          const pool = visits > 1 ? T.returning : night ? T.night : morning ? T.morning : hour < 17 ? T.afternoon : T.evening;
          talk(L(pool, { n: visits }), 3600, 2);
        }, 4700);
        if (morning) later(() => { baseP.hold = undefined; applyProps(); }, 30000);
      }, still ? 0 : 900);
    }, still ? 200 : 1000);

    /* ── life: always on the move, random moves on the way, lots of talking ── */
    let hovering = false, dragging = false, holdUntil = 0;
    const busy = () => hovering || dragging || following || asleep || playing || moving || chasing || hidden || document.hidden;
    const free = () => !hovering && !dragging && !following && !asleep && !chasing && !hidden && !document.hidden;
    const roam = () => {
      if (still) return;
      if (!free() || seat || now() < holdUntil) { later(roam, 900); return; }
      if (moving) { later(roam, 400); return; }
      const s = spot();
      const ms = go(s.x, s.y);
      later(roam, ms + rnd(200, 1100));
    };
    later(roam, 6200);
    const tricks = () => {
      later(tricks, rnd(2600, 5200));
      if (still || !free() || playing) return;
      play(randomMove());
    };
    later(tricks, 7000);
    const chatter = () => {
      later(chatter, rnd(8000, 13000));
      if (!free() || now() - lastTalk < 6500) return;
      talk(chat(), 4800);
    };
    later(chatter, 11000);
    // While flying, keep the speech bubble on the side of the screen with room, based on where Koki actually is right now.
    const sideLoop = window.setInterval(() => {
      if (!moving) return;
      const r = el.getBoundingClientRect();
      el.dataset.h = r.left + r.width / 2 < vw() / 2 ? "l" : "r";
      el.dataset.v = r.top < 190 ? "t" : "b";
    }, 250);
    const starLoop = window.setInterval(() => {
      if (now() > nextStarAt && free()) { nextStarAt = now() + rnd(90000, 150000); spawnStar(); }
    }, 10000);
    const napTimer = window.setInterval(() => {
      if (hidden) return;
      if (!asleep && !dragging && !following && now() - lastPoke > 90000 && !document.hidden) sleep();
      else if (asleep && !dreamed && now() - lastPoke > 102000) { dreamed = true; talk(L(T.dream), 3000); }
    }, 4000);

    /* ── pointer: eyes, follow, hover reactions ── */
    const lastHover: Record<string, number> = {};
    let pointAtT = 0;
    const pointAt = (target: Element) => {
      if (!free() || now() - pointAtT < 25000 || seat) return;
      pointAtT = now();
      holdUntil = now() + 5200;
      const r = target.getBoundingClientRect();
      const { w, h } = size();
      const right = r.right + w + 16 < vw();
      const ms = go(right ? r.right + 10 : r.left - w - 10, r.top + r.height / 2 - h * 0.55, 1.7);
      later(() => { perform({ en: "", ar: "", ms: 2400, a: right ? "pointl" : "point", face: "happy", fx: "stars" }); talk(L(T.point), 2400, 2); }, ms + 30);
    };
    listen(window, "pointermove", (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      poke();
      if (following) { wakeFollow(); return; }
      if (fine && !still && !moving && !dragging) lookAt(px, py);
    }, { passive: true });
    listen(document, "pointerdown", (e: PointerEvent) => { if (following && e.pointerType !== "mouse" && !b.contains(e.target as Node)) { px = e.clientX; py = e.clientY; wakeFollow(); } });
    if (fine) listen(document, "pointerover", (e: PointerEvent) => {
      const t = e.target as Element;
      if (!t?.closest || b.contains(t)) return;
      for (const [sel, key] of HOVERS) {
        const hit = t.closest(sel);
        if (!hit) continue;
        if (key === "cv" && !still) pointAt(hit);
        if (asleep || hidden || dragging) return;
        if (now() - (lastHover[key] ?? 0) < 30000 || now() - lastTalk < 7000 || Math.random() > 0.55) return;
        lastHover[key] = now();
        talk(L(T.hover[key], { x: (hit.textContent || "").trim().slice(0, 24) }), 2800);
        return;
      }
    });

    /* ── scroll ── */
    let lastY = window.scrollY, lastT = performance.now(), whoaAt = 0, settle = 0, scrolled = 0, saidBottom = false;
    listen(window, "scroll", () => {
      poke();
      const t = performance.now();
      const dy = window.scrollY - lastY;
      const v = dy / Math.max(16, t - lastT);
      lastY = window.scrollY; lastT = t;
      scrolled += Math.abs(dy);
      if (seat && !seatRaf) seatRaf = requestAnimationFrame(followSeat);
      if (!saidBottom && window.scrollY + vh() >= document.documentElement.scrollHeight - 60) {
        saidBottom = true;
        later(() => { byName("Celebrate"); talk(L(T.bottom), 3200, 2); }, 300);
      }
      if (still || moving || dragging || following || seat) return;
      if (!fine) setLook(0, Math.sign(dy) * 2.6);
      if (lean.current) lean.current.style.transform = `rotate(${Math.max(-14, Math.min(14, v * 4)).toFixed(1)}deg)`;
      clearTimeout(settle);
      settle = window.setTimeout(() => { if (lean.current && !moving) lean.current.style.transform = ""; if (!fine) setLook(0, 0); }, 180);
      if (Math.abs(v) > 6 && now() - whoaAt > 15000) { whoaAt = now(); face("wow", 1400); talk(L(T.whoa), 1800); }
    }, { passive: true });

    /* ── sections: costume, face and a line ── */
    const greeted = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id;
        secP = COSTUME[id] ?? {};
        currentSec = id;
        applyProps();
        if (asleep || hidden) continue;
        const first = !greeted.has(id);
        if (!first && (Math.random() > 0.25 || now() - lastTalk < 15000)) continue;
        if (first && id === "top") { greeted.add(id); continue; }
        greeted.add(id);
        talk(L(T.sections[id]), 3600, 2);
        face(SECTION_FACE[id] ?? "happy", 2600);
        if (!still && !playing && first) {
          if (id === "contact") byName("Groove");
          else if (id === "about") byName("Hello wave");
          else if (id === "skills") byName("Fix it");
          else if (id === "experience") byName("Salute");
        }
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    SECTIONS.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });

    /* ── page events ── */
    const cheer = (line: string) => { byName("Jump for joy"); talk(line, 3000, 3); };
    listen(window, "koki", (e: CustomEvent<{ type: string; name?: string; kind?: string; cmd?: string }>) => {
      const d = e.detail || { type: "" };
      if (d.type === "copy") cheer(L(T.copied));
      else if (d.type === "cv") cheer(L(T.cv));
      else if (d.type === "project") { if (!asleep) { talk(L(T.project, { x: d.name ?? "", y: d.kind ?? "" }), 3200, 2); face("star", 1400); } }
      else if (d.type === "idx") { if (!asleep) talk(L(T.idx, { x: d.name ?? "" }), 2600); }
      else if (d.type === "cmd") command(d.cmd ?? "");
    });
    listen(document, "click", (e: MouseEvent) => { if ((e.target as HTMLElement).closest?.('a[href$=".pdf"]')) cheer(L(T.cv)); });
    let hiddenAt = 0;
    listen(document, "visibilitychange", () => {
      if (document.hidden) { hiddenAt = now(); return; }
      if (hiddenAt && now() - hiddenAt > 5000 && !hidden) { wake(false); byName("Big hug"); talk(L(T.back), 3200, 3); }
    });
    let leaveAt = 0;
    if (fine) listen(document, "mouseout", (e: MouseEvent) => {
      if (e.relatedTarget || e.clientY > 0 || now() - leaveAt < 60000 || asleep || hidden) return;
      leaveAt = now();
      face("sad", 2200);
      talk(L(T.leave), 2400, 2);
    });
    listen(window, "offline", () => { face("sad", 3000); talk(L(T.offline), 3200, 3); });
    listen(window, "online", () => { face("happy", 2000); talk(L(T.online), 2400, 3); });
    let resizeT = 0, resizeAt = 0, lastW = vw();
    listen(window, "resize", () => {
      clearTimeout(resizeT);
      resizeT = window.setTimeout(() => {
        const p = clamp(pos.x, pos.y);
        place(p.x, p.y);
        if (Math.abs(vw() - lastW) > 120 && now() - resizeAt > 60000) { resizeAt = now(); face("wow", 1600); talk(L(T.resize), 2400); }
        lastW = vw();
      }, 400);
    });
    let selT = 0, selAt = 0;
    listen(document, "selectionchange", () => {
      clearTimeout(selT);
      selT = window.setTimeout(() => {
        const s = document.getSelection()?.toString().trim() ?? "";
        if (s.length < 12 || now() - selAt < 45000 || asleep || hidden) return;
        selAt = now();
        face("think", 1600);
        talk(L(T.select), 2400);
      }, 700);
    });
    let copyAt = 0;
    listen(document, "copy", () => { if (now() - copyAt > 30000) { copyAt = now(); face("cool", 1600); talk(L(T.copyAny), 2400); } });
    let typed = "";
    listen(window, "keydown", (e: KeyboardEvent) => {
      poke();
      if (e.key === "Escape" && following) setFollow(false);
      const t = e.target as HTMLElement;
      if (t?.closest?.("input, textarea") || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "koki" || typed === "كوكي".slice(-4)) { typed = ""; byName("Grand finale"); talk(L(T.name), 3000, 3); }
    });

    /* ── palette commands ── */
    const setHidden = (v: boolean) => {
      hidden = v;
      store.set("koki.hidden", v ? "1" : "0");
      if (v) { setFollow(false); hideStar(); setOn(false); el.dataset.hidden = ""; }
      else { el.removeAttribute("data-hidden"); const s = home(); place(s.x, s.y); byName("Surprise!"); talk(L(T.shown), 2600, 3); }
    };
    function command(cmd: string) {
      if (cmd === "hide") return setHidden(!hidden);
      if (hidden) setHidden(false);
      if (cmd === "move") { wake(false); nextTrick(); }
      else if (cmd === "dance") { wake(false); play(MOVE["Disco"]); }
      else if (cmd === "follow") setFollow(!following);
      else if (cmd === "star") { wake(false); spawnStar(); }
      else if (cmd === "sound") { const v = !soundOn(); setSound(v); talk(L(v ? T.soundOn : T.soundOff), 2400, 3); if (v) beep("happy"); }
      else if (cmd === "nap") { talk(L(T.nap), 2200, 3); later(sleep, 2300); lastPoke = now() - 60000; }
    }

    /* ── on Koki himself: hover, rub, tap, double-tap, drag ── */
    let rub = 0, loveAt = 0, hinted = false, clickT = 0, clicks: number[] = [];
    let down: { x: number; y: number; ox: number; oy: number; id: number } | null = null;
    let wasDrag = false, shakes: number[] = [], lastDir = 0;
    listen(b, "pointerenter", () => {
      hovering = true;
      if (!hinted && !asleep) { hinted = true; talk(L(T.hint), 3200); }
    });
    listen(b, "pointerleave", () => { hovering = false; rub = 0; });
    listen(b, "pointermove", (e: PointerEvent) => {
      if (down && e.pointerId === down.id) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!dragging) {
          if (Math.hypot(dx, dy) < 6) return;
          dragging = true;
          wasDrag = true;
          shakes = [];
          b.setPointerCapture(e.pointerId);
          standUp();
          if (following) { following = false; }
          cancel(flyT);
          moving = false;
          el.removeAttribute("data-moving");
          el.style.transition = "none";
          setPose("drag");
          face("wow", 60000);
          talk(L(T.grab), 60000, 2);
        }
        const dir = Math.sign(e.movementX);
        if (dir && lastDir && dir !== lastDir && Math.abs(e.movementX) > 6) shakes.push(now());
        if (dir) lastDir = dir;
        const p = clamp(down.ox + dx, down.oy + dy);
        if (lean.current) lean.current.style.transform = `rotate(${Math.max(-22, Math.min(22, e.movementX * 1.5)).toFixed(1)}deg)`;
        place(p.x, p.y);
        return;
      }
      if (e.pointerType !== "mouse") return;
      rub += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (rub > 320 && now() - loveAt > 6000) {
        rub = 0;
        loveAt = now();
        byName("In love");
        talk(L(T.love), 2600, 2);
      }
    });
    listen(b, "pointerdown", (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y, id: e.pointerId };
      wasDrag = false;
    });
    const release = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      down = null;
      if (!dragging) return;
      dragging = false;
      el.style.transition = "";
      setPose("fly");
      if (lean.current) lean.current.style.transform = "";
      lastPoke = now();
      const dizzy = shakes.filter((t) => now() - t < 1500).length >= 5;
      if (dizzy) { perform({ en: "", ar: "", ms: 2600, b: "tremble", face: "dizzy" }); talk(L(T.dizzy), 2800, 3); beep("sad"); }
      else { byName("Wiggle"); talk(L(T.drop), 2400, 3); }
    };
    listen(b, "pointerup", release);
    listen(b, "pointercancel", release);
    listen(b, "click", () => {
      if (wasDrag) { wasDrag = false; return; }
      poke();
      beep("tap");
      clicks = [...clicks.filter((t) => now() - t < 4000), now()];
      if (clickT) { cancel(clickT); clickT = 0; setFollow(!following); return; }
      clickT = later(() => {
        clickT = 0;
        if (clicks.length >= 8) { clicks = []; perform({ en: "", ar: "", ms: 2200, b: "drill", face: "dizzy" }); talk(L(T.clicks), 2600, 3); return; }
        if (starOn) { catchStar(); return; }
        nextTrick();
      }, 260);
    });
    listen(starEl, "click", () => { poke(); catchStar(); });

    // Test hook: ?koki=debug exposes the engine so every move can be checked in a browser.
    if (location.search.includes("koki=debug")) (window as unknown as { __koki: unknown }).__koki = { play, perform, command, face, spawnStar, sit, MOVES };

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(napTimer);
      clearInterval(starLoop);
      clearInterval(sideLoop);
      clearTimeout(settle); clearTimeout(resizeT); clearTimeout(selT);
      cancelAnimationFrame(raf); cancelAnimationFrame(fRaf); cancelAnimationFrame(seatRaf);
      io.disconnect();
      offs.forEach((f) => f());
    };
  }, [lang]);

  return (
    <>
      <div className="bot" ref={root}>
        <div className={`bot-say ${on ? "on" : ""}`} aria-hidden="true">{say}</div>
        <span className="k-fx k-fx-zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
        <span className="k-fx k-fx-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i></span>
        <span className="k-fx k-fx-hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i></span>
        <span className="k-fx k-fx-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i></span>
        <span className="k-fx k-fx-question" aria-hidden="true"><i>?</i><i>?</i><i>?</i></span>
        <span className="k-fx k-fx-bang" aria-hidden="true"><i>!</i><i>!</i><i>!</i></span>
        <span className="k-fx k-fx-sweat" aria-hidden="true"><i>💧</i><i>💧</i></span>
        <span className="k-fx k-fx-bubbles" aria-hidden="true"><i>○</i><i>◦</i><i>○</i><i>◦</i></span>
        <span className="k-fx k-fx-lightning" aria-hidden="true"><i>⚡</i><i>⚡</i><i>⚡</i></span>
        <span className="k-fx k-fx-confetti" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="k-orbit" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span>
        <button type="button" ref={btn} className="bot-btn" aria-label={T.label[lang]}>
          <span className="bot-act">
            <span className="bot-lean" ref={lean}>
              <span className="bot-float">
                <KokiSvg lookRef={look} />
              </span>
            </span>
          </span>
          <span className="bot-shadow" aria-hidden="true" />
        </button>
      </div>
      <button type="button" className="k-star" ref={starRef} aria-label={lang === "ar" ? "نجمة، اضغطها ليمسكها كوكي" : "A star. Tap it and Koki will catch it"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 6.9L12 17.6l-6.3 3.3L7 14l-5.1-4.9 7-.9z" fill="#F5D98B" stroke="#C99A3E" strokeWidth=".8" /></svg>
      </button>
    </>
  );
}
