import data from "@/content/data.json";

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">03 / Skills</p>
          <h2 className="h2">Tools I build with.</h2>
        </div>
        <div className="skills-grid">
          {data.skills.map((g, i) => (
            <div key={g.group} data-spot className="skill-card reveal" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
