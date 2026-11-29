import type { Content } from "@/content";

export default function Skills({ c }: { c: Content }) {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{c.ui.skills.kicker}</p>
          <h2 className="h2">{c.ui.skills.title}</h2>
        </div>
        <div className="skills-grid">
          {c.skills.map((g, i) => (
            <div key={g.group} data-spot className="skill-card reveal" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
              <h3>{g.group}</h3>
              <ul dir="ltr">
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
