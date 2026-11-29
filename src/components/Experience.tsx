import type { Content } from "@/content";

export default function Experience({ c }: { c: Content }) {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{c.ui.experience.kicker}</p>
          <h2 className="h2">{c.ui.experience.title}</h2>
        </div>
        <ol className="exp">
          {c.experience.map((e, i) => (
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
