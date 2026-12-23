import type { Content } from "@/content";

export default function Experience({ c }: { c: Content }) {
  const t = c.ui.tools;
  return (
    <section id="experience" className="section">
      <div className="wrap xp">
        <div>
          <h2>{c.ui.experience.title}</h2>
          <ul className="jobs">
            {c.experience.map((e) => (
              <li key={e.company}><b>{e.company}</b><span>{e.role}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t.title}</h2>
          <dl className="tools">
            {t.groups.map(([label, items]) => (
              <div key={label as string}>
                <dt>{label}</dt>
                <dd><bdi>{(items as string[]).join(t.sep)}</bdi></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
