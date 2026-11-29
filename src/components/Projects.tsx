import type { Content } from "@/content";
import TiltCard from "./TiltCard";
import DiagramFrame from "./DiagramFrame";
import { diagramFor } from "./Diagrams";

function Logo({ src, tile, name, size = "lg" }: { src: string; tile: string; name: string; size?: "lg" | "sm" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <span className={`logo logo-${size} ${tile === "light" ? "logo-light" : ""}`}><img src={src} alt={`${name} logo`} loading="lazy" decoding="async" width={64} height={64} /></span>;
}

export default function Projects({ c }: { c: Content }) {
  const u = c.ui.projects;
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{u.kicker}</p>
          <h2 className="h2">{u.title}</h2>
          <p className="lede">{u.lede}</p>
        </div>

        <div className="featured">
          {c.featured.map((p, i) => {
            const d = diagramFor(p.id, c.dg);
            return (
              <div key={p.id} data-reveal className="reveal">
                <TiltCard className={`project ${i % 2 ? "flip" : ""}`} style={{ ["--hue" as string]: p.hue }}>
                  <div className="project-glow" aria-hidden="true" />
                  <div className="project-viz">
                    <DiagramFrame caption={d.caption}>{d.node}</DiagramFrame>
                  </div>
                  <div className="project-body">
                    <div className="project-head">
                      <Logo src={p.logo} tile={p.tile} name={p.name} />
                      <div>
                        <span className="project-no">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="project-name">
                          {p.name}
                          {p.alt && <span className="alt">{p.alt}</span>}
                        </h3>
                      </div>
                    </div>
                    <p className="project-lead">{p.lead}</p>
                    <p className="project-sum">{p.summary}</p>
                    <ul className="project-caps">
                      {p.capabilities.map((x) => <li key={x}>{x}</li>)}
                    </ul>
                    <ul className="chips" aria-label={`${p.name} ${u.tech}`} dir="ltr">
                      {p.stack.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </div>

        <div className="other" id="other-work">
          <div data-reveal className="reveal"><h3 className="h3">{u.other}</h3></div>
          <div className="other-grid">
            {c.other.map((p, i) => (
              <article key={p.id} data-spot className="mini reveal" data-reveal style={{ ["--d" as string]: `${(i % 3) * 70}ms` }}>
                <div className="mini-head">
                  <Logo src={p.logo} tile={p.tile} name={p.name} size="sm" />
                  <h4>
                    {p.name}
                    {p.alt && <span className="alt">{p.alt}</span>}
                  </h4>
                </div>
                <p>{p.summary}</p>
                <ul className="chips chips-sm" aria-label={`${p.name} ${u.tech}`} dir="ltr">
                  {p.stack.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
