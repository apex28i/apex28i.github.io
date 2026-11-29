import data from "@/content/data.json";

export default function Marquee() {
  const items = Array.from(new Set(data.skills.flatMap((s) => s.items)));
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half).concat(items.slice(0, 2))];
  return (
    <div className="marquee" aria-hidden="true">
      {rows.map((row, r) => (
        <div key={r} className={`marquee-row ${r === 1 ? "rev" : ""}`}>
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <span key={k} className="marquee-set">
                {row.map((w) => (
                  <span key={w + k} className={`mq ${r === 1 ? "mq-fill" : ""}`}>
                    {w}
                    <i>◆</i>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
