import type { Content } from "@/content";

type D = Content["dg"];

export function Mabiaati({ d, rtl }: { d: D["mabiaati"]; rtl: boolean }) {
  /* Mirror positions (not glyphs) for Arabic. */
  const x = (v: number, w = 0) => (rtl ? 1976 - v - w : v);
  return (
    <>
      <svg className="flow-wide" viewBox="704 1456 568 380" style={{ ["--dir" as string]: rtl ? -1 : 1 }}>
        <g fill="none" stroke="#8295ee" strokeWidth="1.5">
          {[704, 912, 1120].map((v) => <rect key={v} x={x(v, 152)} y="1456" width="152" height="48" rx="8" />)}
          {[780, 988, 1196].map((v) => <path key={v} d={`M${x(v)} 1504L${x(766)} 1610`} />)}
          <path d={`M${x(1210)} 1714V1800H${x(766)}V1716M${x(766) - 6} 1724l6-10l6 10`} />
        </g>
        {d.roles.map((r, i) => <text key={r} x={x(780 + i * 208)} y="1485" className="t-role">{r}</text>)}
        {d.boxes.map(([title, note], i) => (
          <g key={title}>
            {i < 3 && <path d={`M${x(828 + i * 148)} 1662H${x(852 + i * 148)}`} stroke="#fff" strokeWidth="2" />}
            <rect x={x(704 + i * 148, 124)} y="1610" width="124" height="104" rx="12" fill="#fff" />
            <text x={x(766 + i * 148)} y="1658" className="t-box">{title}</text>
            <text x={x(766 + i * 148)} y="1686" className="t-note">{note}</text>
          </g>
        ))}
        <text x={x(988)} y="1830" className="t-loop">{d.loop}</text>
        <g transform={`translate(${x(988)} 1662)`}>
          <circle className="money" r="7" fill="#ff6b2c" />
        </g>
      </svg>
      <ul className="flow-tall">
        {d.boxes.map(([title, note]) => <li key={title}><b>{title}</b><span>{note}</span></li>)}
        <li className="money-v" />
      </ul>
    </>
  );
}

export function Darahim({ d }: { d: D["darahim-box"] }) {
  return (
    <div className="panel dar">
      <div className="dar-offers">
        <span>{d.offer}</span>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 2L100 38" vectorEffect="non-scaling-stroke" /></svg>
        <span>{d.counter}</span>
      </div>
      <svg className="dar-route" viewBox="186 2448 448 82">
        <path d="M196 2520H280V2464H420V2520H540V2474H620" fill="none" stroke="#0f1513" strokeWidth="3" />
        <circle cx="196" cy="2520" r="7" fill="#0f1513" />
        <circle cx="620" cy="2474" r="7" fill="#fff" stroke="#0f1513" strokeWidth="3" />
        <circle className="driver" cx="420" cy="2494" r="10" fill="#ff6b2c" />
      </svg>
      <p>{d.live}</p>
    </div>
  );
}

export function Glambox({ d }: { d: D["glambox"] }) {
  return (
    <div className="panel glam">
      <div><b>{d.app}</b><span>{d.appNote}</span></div>
      <i className="dot-on" />
      <div className="ink"><b>{d.api}</b><span>{d.apiNote}</span></div>
      <i />
      <div><b>{d.dash}</b><span>{d.dashNote}</span></div>
    </div>
  );
}

export function Raf({ d }: { d: D["raf"] }) {
  return (
    <div className="raf">
      <ul>
        {d.stores.map((s) => <li key={s}><b>{s}</b><span>{d.modules.join(" · ")}</span></li>)}
      </ul>
      <div className="raf-wires">
        <svg viewBox="0 0 100 80" preserveAspectRatio="none">
          <path d="M16.5 0L50 80M50 0V80M83.5 0L50 80" vectorEffect="non-scaling-stroke" />
        </svg>
        <i />
      </div>
      <p className="raf-api" dir="ltr">{d.api}</p>
      <i className="raf-stem" />
      <p className="raf-redis">{d.redis}</p>
    </div>
  );
}
