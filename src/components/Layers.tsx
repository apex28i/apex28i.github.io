"use client";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content";

/* Geometry is taken one to one from the Figma frame (1440 wide). */
const TOP = "M207.8 0L415.6 120L207.8 240L0 120Z";
const SIDE_A = "M0 0L207.8 120V133.2L0 13.2Z";
const SIDE_B = "M0 120L207.8 0V13.2L0 133.2Z";

const APP_SLOTS = [[896.5, 239], [836, 274], [957, 274], [776, 309], [896.5, 309], [1017, 309], [836, 344], [957, 344], [896.5, 378]];
const API_DOTS = [[893, 414], [856, 435], [819, 457], [781, 478]];
const API_BARS: [number, number, number, number][] = [[927, 433, 93.6, 54], [889, 454, 56, 32.4], [852, 476, 114.4, 66], [814, 498, 39.5, 22.8]];
const DATA: [number, number, number, number, string][] = [];
[[895, 557], [866, 574], [837, 590], [808, 607], [779, 624]].forEach(([x, y], row) => {
  DATA.push([x, y, 37.4, 21.6, row ? "#4b5753" : "#ff6b2c"]);
  DATA.push([x + 50, y + 29, 49.8, 28.8, row ? "#38423f" : "#8e9a95"]);
  DATA.push([x + 113, y + 65, 29.1, 16.8, row ? "#38423f" : "#8e9a95"]);
});
const bar = (x: number, y: number, w: number, h: number) => `M${x + 12.5} ${y}l${w} ${h}l-12.5 7.2l${-w} ${-h}Z`;
const tile = (x: number, y: number) => `M${x + 49.9} ${y}l35.3 20.4l-49.9 28.8L${x} ${y + 28.8}Z`;

/* y of each plate's top face, colours, and how far it starts from its place when stacked. */
const PLATES = [
  { y: 208, from: 200, top: "#ffffff", a: "#e3e6df", b: "#cdd2c9", line: "#0f1513" },
  { y: 362, from: 67, top: "#1f45e0", a: "#1735b0", b: "#10257f", line: "#1f45e0" },
  { y: 516, from: -66, top: "#0f1513", a: "#27302d", b: "#050807", line: "#0f1513" },
  { y: 670, from: -200, top: "#f6f7f3", a: "#e9ece5", b: "#d5dad1", line: "#0f1513" },
];
const TAGS = ["Flutter · Kotlin · Swift", "NestJS · REST · GraphQL", "PostgreSQL · MySQL · Prisma", "Docker · CI/CD · Cloud"];
const ROWS = [328, 482, 636, 790];

export default function Layers({ c, rtl }: { c: Content; rtl: boolean }) {
  const [on, setOn] = useState<number | null>(null);
  const [small, setSmall] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const logos = [...c.featured, ...c.other];

  useEffect(() => {
    const mq = matchMedia("(max-width: 900px)");
    const sync = () => setSmall(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("paused", !e.isIntersecting));
    io.observe(el);
    return () => { mq.removeEventListener("change", sync); io.disconnect(); };
  }, []);

  /* Arabic mirrors the leader lines and labels; the plates only move across. */
  const width = small ? 580 : 660;
  const viewX = rtl ? 1440 - 668 - width : 668;
  const mirror = rtl ? "translate(1440 0) scale(-1 1)" : undefined;
  const hover = (i: number | null) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setOn(i),
    onPointerLeave: () => setOn(null),
  });

  return (
    <div className="layers" ref={ref}>
      <svg viewBox={`${viewX} 194 ${width} 744`} role="img" aria-label={c.ui.hero.stage}>
        <g className="pulse">
          <g transform={mirror}>
            <path d={`M680 328V790${ROWS.map((y) => `M680 ${y}h22`).join("")}`} fill="none" stroke="#ff6b2c" strokeWidth="2" />
            <circle className="pulse-dot" cx="680" cy="328" r="7" fill="#ff6b2c" />
          </g>
        </g>

        <g transform={rtl ? "translate(-384 0)" : undefined}>
          {[3, 2, 1, 0].map((i) => {
            const p = PLATES[i];
            return (
              <g key={i} className="plate" style={{ ["--from" as string]: `${p.from}px`, ["--i" as string]: 3 - i }}>
                <g className={`lift ${on === i ? "up" : on === null ? "" : "dim"}`} {...hover(i)}>
                  <g stroke={p.line}>
                    <path d={SIDE_A} fill={p.a} transform={`translate(704 ${p.y + 120})`} />
                    <path d={SIDE_B} fill={p.b} transform={`translate(911.8 ${p.y + 120})`} />
                    <path d={TOP} fill={p.top} transform={`translate(704 ${p.y})`} />
                  </g>
                  {i === 0 && APP_SLOTS.map(([x, y], k) => (
                    <image key={k} href={logos[k].logo} x={x} y={y} width="31" height="31" style={{ clipPath: "inset(0 round 7px)" }} />
                  ))}
                  {i === 1 && (
                    <>
                      {API_DOTS.map(([x, y]) => <path key={y} d={bar(x, y, 18.7, 10.8)} fill="#fff" />)}
                      {API_BARS.map(([x, y, w, h]) => <path key={y} d={`M${x + 8.4} ${y}l${w} ${h}l-8.4 4.8L${x} ${y + 4.8}Z`} fill="#8c9ef0" />)}
                    </>
                  )}
                  {i === 2 && DATA.map(([x, y, w, h, f]) => <path key={`${x}-${y}`} d={bar(x, y, w, h)} fill={f} />)}
                  {i === 3 && [[816, 735, "#0f1513"], [870, 766, "#0f1513"], [925, 797, "#1e9e62"]].map(([x, y, f]) => (
                    <path key={x} d={tile(x as number, y as number)} fill={f as string} />
                  ))}
                </g>
              </g>
            );
          })}
        </g>

        <g className="labels">
          {c.ui.hero.layers.map((label, i) => (
            <g key={label} className={on === null || on === i ? "" : "dim"} {...hover(i)}>
              <g transform={mirror}>
                <path d={`M1130 ${ROWS[i]}h8`} stroke="#dce0d9" strokeWidth="1.5" />
                <circle cx="1130" cy={ROWS[i]} r="4" fill={i ? "#0f1513" : "#ff6b2c"} />
              </g>
              <text className="l-name" x={rtl ? 290 : 1150} y={ROWS[i] + (small ? 7 : -5)}>{label}</text>
              {!small && (
                <text className="l-tag" x={rtl ? 290 : 1150} y={ROWS[i] + 17} direction="ltr" textAnchor={rtl ? "end" : "start"}>{TAGS[i]}</text>
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
