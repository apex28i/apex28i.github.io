import data from "@/content/data.json";
import TiltCard from "./TiltCard";
import DiagramFrame from "./DiagramFrame";
import { diagrams } from "./Diagrams";

export default function Projects() {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">04 / Selected Projects</p>
          <h2 className="h2">Four products, end to end.</h2>
          <p className="lede">Platforms with several user roles, real money flows and third-party integrations.</p>
        </div>

        <div className="featured">
          {data.featured.map((p, i) => {
            const d = diagrams[p.id];
            return (
              <div key={p.id} data-reveal className="reveal">
                <TiltCard className={`project ${i % 2 ? "flip" : ""}`} style={{ ["--hue" as string]: p.hue }}>
                  <div className="project-glow" aria-hidden="true" />
                  <div className="project-viz">
                    <DiagramFrame caption={d.caption}>{d.node}</DiagramFrame>
                  </div>
                  <div className="project-body">
                    <div className="project-head">
                      <span className="project-no">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="project-name">
                          {p.name}
                          {p.arabic && <span lang="ar" dir="rtl" className="ar">{p.arabic}</span>}
                        </h3>
                        <p className="project-lead">{p.lead}</p>
                      </div>
                    </div>
                    <p className="project-sum">{p.summary}</p>
                    <ul className="project-caps">
                      {p.capabilities.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <ul className="chips" aria-label={`${p.name} technology`}>
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </div>

        <div className="other" id="other-work">
          <div data-reveal className="reveal">
            <h3 className="h3">Other work</h3>
          </div>
          <div className="other-grid">
            {data.other.map((p, i) => (
              <article key={p.name} data-spot className="mini reveal" data-reveal style={{ ["--d" as string]: `${(i % 3) * 70}ms` }}>
                <h4>
                  {p.name}
                  {p.arabic && <span lang="ar" dir="rtl" className="ar">{p.arabic}</span>}
                </h4>
                <p>{p.summary}</p>
                <ul className="chips chips-sm" aria-label={`${p.name} technology`}>
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
