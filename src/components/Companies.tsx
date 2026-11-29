import type { Content } from "@/content";

/** A quiet strip of the companies worked at, in place of a moving marquee. */
export default function Companies({ c }: { c: Content }) {
  return (
    <section className="companies" aria-label={c.ui.companies}>
      <div className="wrap companies-in">
        <p className="companies-label">{c.ui.companies}</p>
        <ul className="companies-list">
          {c.experience.map((e) => (
            <li key={e.company}>{e.company}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
