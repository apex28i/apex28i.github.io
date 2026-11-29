import type { Content } from "@/content";
import HeroStage from "./HeroStage";

const CHIPS: { id: string; x: number; y: number; s: number; z: number; d: number; dl: number }[] = [
  { id: "mabiaati", x: 3, y: 6, s: 8, z: 9, d: 5.2, dl: 0 },
  { id: "glambox", x: 41, y: 3, s: 7.4, z: 7, d: 6.4, dl: -2 },
  { id: "darahim-box", x: 0, y: 27, s: 9.4, z: 14, d: 5.8, dl: -1 },
  { id: "raf", x: 42, y: 24, s: 9, z: 12, d: 6.8, dl: -3 },
  { id: "rakaz", x: 6, y: 46, s: 6.6, z: 4, d: 7.2, dl: -4 },
  { id: "tap", x: 38, y: 44, s: 7, z: 8, d: 6, dl: -2.5 },
];

/** The hero visual: a phone with the real app icons, built from HTML and CSS only.
    No canvas, no WebGL, no images beyond the ten small icons. All motion is transform/opacity. */
export default function HeroPhone({ c }: { c: Content }) {
  const all = [...c.featured, ...c.other];
  const logo = (id: string) => all.find((x) => x.id === id)!;
  return (
    <HeroStage label={c.ui.hero.stage}>
      <div className="hp-glow" />
      <div className="hp-ring hp-ring-a" />
      <div className="hp-ring hp-ring-b" />
      <div className="hp-sway">
        <div className="hp-device">
          <i className="hp-key hp-key-a" /><i className="hp-key hp-key-b" /><i className="hp-key hp-key-c" />
          <div className="hp-screen">
            <span className="hp-notch" />
            <div className="hp-status"><span>9:41</span><span className="hp-bars"><i /><i /><i /></span></div>
            <div className="hp-toast"><i />{c.ui.hero.toast}</div>
            <div className="hp-widget">
              <p className="hp-w-name" dir="ltr">Zuhair</p>
              <p className="hp-w-sub" dir="ltr">Mobile + Backend</p>
              <span className="hp-eq" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            </div>
            <ul className="hp-grid">
              {c.phoneApps.map(([id, label], i) => {
                const p = logo(id);
                return (
                  <li key={id} className="hp-app" style={{ ["--i" as string]: i }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={p.tile === "light" ? "is-light" : ""} src={p.logo} alt="" width={48} height={48} decoding="async" />
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
            <span className="hp-home" />
          </div>
          <i className="hp-glare" />
        </div>
      </div>

      {CHIPS.map((k) => {
        const p = logo(k.id);
        return (
          <div key={k.id} className="hp-chip" style={{ left: `${k.x}em`, top: `${k.y}em`, width: `${k.s}em`, height: `${k.s}em`, ["--z" as string]: `${k.z}em`, ["--d" as string]: `${k.d}s`, ["--dl" as string]: `${k.dl}s` }}>
            <div className={`hp-chip-in ${p.tile === "light" ? "is-light" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt="" width={96} height={96} decoding="async" />
            </div>
          </div>
        );
      })}
    </HeroStage>
  );
}
