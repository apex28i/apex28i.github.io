import { content, dirOf, type Locale } from "@/content";
import RunningHead from "./RunningHead";
import Cover, { type Toc } from "./Cover";
import Chapter from "./Chapter";
import Seal from "./Seal";
import CopyEmail from "./CopyEmail";
import { diagramFor } from "./Diagrams";
import { roman, pad } from "./roman";

export default function Site({ locale }: { locale: Locale }) {
  const c = content[locale];
  const m = c.mono;
  const ch = m.chapters;
  const dir = dirOf(locale);
  const toc: Toc = [
    { id: "profile", n: 1, title: ch.profile },
    { id: "method", n: 2, title: ch.method },
    { id: "works", n: 3, title: ch.works },
    { id: "catalogue", n: 4, title: ch.catalogue },
    { id: "instruments", n: 5, title: ch.instruments },
    { id: "positions", n: 6, title: ch.positions },
    { id: "correspondence", n: 7, title: ch.correspondence },
  ];
  const k = c.contact;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c.name,
    jobTitle: c.title,
    email: `mailto:${k.email}`,
    telephone: k.phone,
    url: `https://apex28i.github.io${locale === "ar" ? "/ar/" : "/"}`,
    sameAs: [k.github, k.linkedin],
    knowsAbout: c.skills.flatMap((s) => s.items),
  };
  const latin = (p: { name: string; alt: string }) => (locale === "ar" ? p.alt || p.name : p.name);

  return (
    <div className="site" dir={dir} lang={locale}>
      <a className="skip" href="#profile">{locale === "ar" ? "انتقل إلى المحتوى" : "Skip to content"}</a>
      <RunningHead c={c} />
      <main>
        <Cover c={c} toc={toc} />

        <div className="pages">
          {/* I. Profile */}
          <Chapter id="profile" n={1} title={ch.profile}>
            <div className="profile">
              <p className="profile-statement">{c.statement}</p>
              <aside className="profile-side">
                <dl className="facts">
                  {c.ui.about.facts.map(([a, b]) => (
                    <div key={a}><dt>{a}</dt><dd>{b}</dd></div>
                  ))}
                  <div>
                    <dt>{m.profileLang}</dt>
                    <dd>{c.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          </Chapter>

          {/* II. Method */}
          <Chapter id="method" n={2} title={ch.method} intro={m.methodIntro}>
            <ol className="method">
              {c.anatomy.map((s, i) => (
                <li key={s.label}>
                  <span className="method-n">{pad(i + 1)}</span>
                  <h3 className="method-l">{s.label}</h3>
                  <p className="method-t">{s.title}</p>
                  <p className="method-x">{s.text}</p>
                  <p className="method-tags" dir="ltr">{s.tags.join(" · ")}</p>
                </li>
              ))}
            </ol>
          </Chapter>

          {/* III. Selected works */}
          <Chapter id="works" n={3} title={ch.works} intro={m.worksIntro}>
            <div className="plates">
              {c.featured.map((p, i) => {
                const d = diagramFor(p.id, c.dg);
                return (
                  <article key={p.id} className="plate" style={{ ["--hue" as string]: p.hue }}>
                    <div className="plate-side">
                      <p className="plate-no">{m.plate} {roman(i + 1)}</p>
                      <Seal ring={`${latin(p).toUpperCase()} · SELECTED WORK · MMXXVI · `} size={150} id={`seal-${p.id}`}>
                        <span className={`seal-logo ${p.tile === "light" ? "is-light" : ""}`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.logo} alt={`${p.name} logo`} width={60} height={60} loading="lazy" decoding="async" />
                        </span>
                      </Seal>
                    </div>

                    <div className="plate-main">
                      <p className="plate-kind">{p.kind}</p>
                      <h3 className="plate-name">
                        {p.name}
                        {p.alt && <span className="plate-alt">{p.alt}</span>}
                      </h3>
                      <blockquote className="plate-lead">{p.lead}</blockquote>
                      <p className="plate-sum">{p.summary}</p>
                      <dl className="spec">
                        <div><dt>{m.spec.discipline}</dt><dd>{p.kind}</dd></div>
                        <div><dt>{m.spec.stack}</dt><dd dir="ltr" className="spec-stack">{p.stack.join(" · ")}</dd></div>
                        <div>
                          <dt>{m.spec.capabilities}</dt>
                          <dd>
                            <ol className="spec-caps">
                              {p.capabilities.map((x) => <li key={x}>{x}</li>)}
                            </ol>
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <figure className="fig">
                      {d.node}
                      <figcaption><span>{m.fig} {roman(i + 1)}</span> {d.caption}</figcaption>
                    </figure>
                  </article>
                );
              })}
            </div>
          </Chapter>

          {/* IV. Further work */}
          <Chapter id="catalogue" n={4} title={ch.catalogue}>
            <table className="cat">
              <thead>
                <tr>
                  <th scope="col">{m.cat.no}</th>
                  <th scope="col">{m.cat.work}</th>
                  <th scope="col">{m.cat.discipline}</th>
                  <th scope="col">{m.cat.stack}</th>
                </tr>
              </thead>
              <tbody>
                {c.other.map((p, i) => (
                  <tr key={p.id}>
                    <td className="cat-no">{pad(i + 1)}</td>
                    <td>
                      <div className="cat-work">
                      <span className={`cat-logo ${p.tile === "light" ? "is-light" : ""}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.logo} alt="" width={40} height={40} loading="lazy" decoding="async" />
                      </span>
                      <span>
                        <span className="cat-name">{p.name}{p.alt && <span className="cat-alt">{p.alt}</span>}</span>
                        <span className="cat-sum">{p.summary}</span>
                      </span>
                      </div>
                    </td>
                    <td className="cat-kind">{p.kind}</td>
                    <td className="cat-stack" dir="ltr">{p.stack.join(" · ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Chapter>

          {/* V. Instruments */}
          <Chapter id="instruments" n={5} title={ch.instruments}>
            <div className="inst">
              {c.skills.map((g) => (
                <div key={g.group} className="inst-g">
                  <h3>{g.group}</h3>
                  <ul dir="ltr">
                    {g.items.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Chapter>

          {/* VI. Positions */}
          <Chapter id="positions" n={6} title={ch.positions}>
            <ol className="pos">
              {c.experience.map((e, i) => (
                <li key={e.company}>
                  <span className="pos-n">{pad(i + 1)}</span>
                  <span className="pos-co">{e.company}</span>
                  <span className="pos-role">{e.role}</span>
                </li>
              ))}
            </ol>
          </Chapter>

          {/* VII. Correspondence */}
          <Chapter id="correspondence" n={7} title={ch.correspondence} className="corr">
            <p className="corr-title">{m.corrTitle}</p>
            <p className="corr-lead">{m.corrLead}</p>
            <a className="corr-mail" href={`mailto:${k.email}`} dir="ltr">{k.email}</a>
            <dl className="corr-list">
              <div><dt>{c.ui.contact.phone}</dt><dd><a href={`tel:${k.phone}`} dir="ltr">{k.phoneDisplay}</a></dd></div>
              <div><dt>GitHub</dt><dd><a href={k.github} target="_blank" rel="noopener noreferrer" dir="ltr">github.com/apex28i</a></dd></div>
              <div><dt>LinkedIn</dt><dd><a href={k.linkedin} target="_blank" rel="noopener noreferrer" dir="ltr">linkedin.com/in/apex28dev</a></dd></div>
            </dl>
            <div className="corr-actions">
              <a className="btn btn-ink" href="/Zuhair-Saleh-CV.pdf" download>{m.dossier}</a>
              <CopyEmail email={k.email} label={c.ui.contact.copy} done={c.ui.contact.copied} />
            </div>
          </Chapter>

          <footer className="colophon">
            <p className="colophon-h">{m.colophon}</p>
            <p>{m.colophonText}</p>
            <p className="colophon-end">© {m.year} {c.name} · <a href={c.ui.nav.langHref}>{m.otherEdition}</a> · <a href="#cover">{m.top} ↑</a></p>
          </footer>
        </div>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
