import data from "@/content/data.json";

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">04 / Experience</p>
          <h2 className="h2">Where I've worked.</h2>
        </div>
        <ol className="exp">
          {data.experience.map((e, i) => (
            <li key={e.company} className="exp-row reveal" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
              <span className="exp-no">{String(i + 1).padStart(2, "0")}</span>
              <span className="exp-company">{e.company}</span>
              <span className="exp-role">{e.role}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
