import type { Content } from "@/content";

/** Experience, right under the hero: each company with the role held there. */
export default function Companies({ c }: { c: Content }) {
  return (
    <section className="xp" id="experience" aria-labelledby="xp-t">
      <div className="wrap">
        <div className="xp-head">
          <p className="xp-label" id="xp-t">{c.ui.nav.experience}</p>
          <p className="xp-title">{c.ui.experience.title}</p>
        </div>
        <ol className="xp-grid">
          {c.experience.map((e, i) => (
            <li key={e.company} className={`xp-card ${i === 0 ? "xp-lead" : ""}`}>
              <span className="xp-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="xp-co">{e.company}</span>
              <span className="xp-role">{e.role}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
