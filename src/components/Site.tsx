import { content, dirOf, type Locale } from "@/content";
import CopyEmail from "./CopyEmail";
import { diagramFor } from "./Diagrams";
import { pad } from "./roman";

function Logo({ src, light, name, size = 44 }: { src: string; light: boolean; name: string; size?: number }) {
  return (
    <span className={`logo ${light ? "logo-light" : ""}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`${name} logo`} width={size} height={size} loading="lazy" decoding="async" />
    </span>
  );
}

export default function Site({ locale }: { locale: Locale }) {
  const c = content[locale];
  const b = c.bento;
  const k = c.contact;
  const dir = dirOf(locale);
  const all = [...c.featured, ...c.other];
  const apps = c.phoneApps.map(([id, label]) => ({ id, label, p: all.find((x) => x.id === id)! }));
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

  return (
    <div className="site" dir={dir} lang={locale}>
      <a className="skip" href="#work">{locale === "ar" ? "انتقل إلى المحتوى" : "Skip to content"}</a>

      <header className="bar">
        <a href="#top" className="bar-name">
          <span className="bar-mark" aria-hidden="true">ZS</span>
          <span>{c.name}</span>
        </a>
        <nav className="bar-links" aria-label="Primary">
          <a href="#work">{b.nav.work}</a>
          <a href="#stack">{b.nav.stack}</a>
          <a href="#experience">{b.nav.experience}</a>
          <a href="#contact">{b.nav.contact}</a>
        </nav>
        <div className="bar-end">
          <a className="bar-lang" href={c.ui.nav.langHref} hrefLang={c.ui.nav.langHref === "/" ? "en" : "ar"}>{c.ui.nav.lang}</a>
          <a className="pill-btn" href="/Zuhair-Saleh-CV.pdf" download>{b.cv}</a>
        </div>
      </header>

      <main className="grid" id="top">
        {/* ---------- intro band ---------- */}
        <section className="tile hero" aria-label={c.name}>
          <span className="tag"><i className="dot" />{b.available}</span>
          <h1 className="hero-name" dir="ltr">Zuhair<br />Saleh</h1>
          <p className="hero-title">{c.title}</p>
          <p className="hero-tag">{c.tagline}</p>
          <div className="hero-cta">
            <a className="btn btn-accent" href="#work">{b.viewWork}</a>
            <a className="btn btn-plain" href="/Zuhair-Saleh-CV.pdf" download>{b.cv}</a>
          </div>
        </section>

        <section className="tile t-accent" aria-label={c.positioning}>
          <p className="big-pos">{c.positioning}</p>
          <p className="pos-stack" dir="ltr">Flutter · NestJS · Node.js · PostgreSQL</p>
        </section>

        <section className="tile t-dark t-reach" aria-label={b.nav.contact}>
          <p className="label">{b.nav.contact}</p>
          <a className="reach-mail" href={`mailto:${k.email}`} dir="ltr">{k.email}</a>
          <CopyEmail email={k.email} label={b.copy} done={b.copied} />
        </section>

        <section className="tile apps" aria-label={b.productsTitle}>
          <div className="apps-head">
            <h2 className="tile-title">{b.productsTitle}</h2>
            <p className="muted">{b.productsSub}</p>
          </div>
          <ul className="apps-grid">
            {apps.map((a) => (
              <li key={a.id}>
                <Logo src={a.p.logo} light={a.p.tile === "light"} name={a.p.name} size={56} />
                <span>{a.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="tile about" aria-labelledby="about-t">
          <p className="label" id="about-t">{b.about}</p>
          <p className="about-text">{c.statement}</p>
          <dl className="about-facts">
            {c.ui.about.facts.map(([x, y]) => (
              <div key={x}><dt>{x}</dt><dd>{y}</dd></div>
            ))}
            <div><dt>{b.languages}</dt><dd>{c.languages.map((l) => `${l.name} · ${l.level}`).join(" / ")}</dd></div>
          </dl>
        </section>

        {/* ---------- selected work ---------- */}
        <header className="band" id="work">
          <h2>{b.work}</h2>
          <p className="muted">{b.workSub}</p>
        </header>

        {c.featured.map((p, i) => {
          const d = diagramFor(p.id, c.dg);
          return (
            <article key={p.id} className={`tile proj proj-${i}`} style={{ ["--hue" as string]: p.hue }}>
              <div className="proj-head">
                <Logo src={p.logo} light={p.tile === "light"} name={p.name} size={52} />
                <div className="proj-id">
                  <h3>{p.name}{p.alt && <span className="alt">{p.alt}</span>}</h3>
                  <span className="pill">{p.kind}</span>
                </div>
                <span className="proj-no">{pad(i + 1)}</span>
              </div>
              <p className="proj-lead">{p.lead}</p>
              <p className="proj-sum">{p.summary}</p>
              <figure className="proj-fig">
                {d.node}
                <figcaption>{d.caption}</figcaption>
              </figure>
              <details className="caps">
                <summary>{b.specs} <span className="caps-n">{p.capabilities.length}</span><i aria-hidden="true" /></summary>
                <ol>
                  {p.capabilities.map((x) => <li key={x}>{x}</li>)}
                </ol>
              </details>
              <ul className="chips" dir="ltr" aria-label={`${p.name} ${c.ui.projects.tech}`}>
                {p.stack.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </article>
          );
        })}

        {/* ---------- more, stack, method ---------- */}
        <section className="tile more" aria-labelledby="more-t">
          <h2 className="tile-title" id="more-t">{b.more}</h2>
          <ul className="more-list">
            {c.other.map((p) => (
              <li key={p.id}>
                <Logo src={p.logo} light={p.tile === "light"} name={p.name} size={44} />
                <div className="more-txt">
                  <p className="more-name">{p.name}{p.alt && <span className="alt">{p.alt}</span>}</p>
                  <p className="more-sum">{p.summary}</p>
                </div>
                <span className="pill pill-soft">{p.kind}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="tile stack" id="stack" aria-labelledby="stack-t">
          <h2 className="tile-title" id="stack-t">{b.stack}</h2>
          <div className="stack-groups">
            {c.skills.map((g) => (
              <div key={g.group}>
                <p className="label">{g.group}</p>
                <ul className="chips chips-lg" dir="ltr">
                  {g.items.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="tile method" aria-labelledby="method-t">
          <div className="method-head">
            <h2 className="tile-title" id="method-t">{b.method}</h2>
            <p className="muted">{b.methodSub}</p>
          </div>
          <ol className="method-steps">
            {c.anatomy.map((s, i) => (
              <li key={s.label}>
                <span className="step-n">{pad(i + 1)}</span>
                <p className="step-l">{s.label}</p>
                <p className="step-t">{s.title}</p>
                <p className="step-tags" dir="ltr">{s.tags.slice(0, 3).join(" · ")}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- experience & contact ---------- */}
        <section className="tile exp" id="experience" aria-labelledby="exp-t">
          <h2 className="tile-title" id="exp-t">{b.experience}</h2>
          <ol className="exp-list">
            {c.experience.map((e, i) => (
              <li key={e.company}>
                <span className="exp-n">{pad(i + 1)}</span>
                <span className="exp-co">{e.company}</span>
                <span className="exp-role">{e.role}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="tile links" aria-labelledby="links-t">
          <h2 className="tile-title" id="links-t">{b.elsewhere}</h2>
          <ul className="link-list">
            <li><a href={k.github} target="_blank" rel="noopener noreferrer"><span>GitHub</span><span dir="ltr">apex28i</span><i aria-hidden="true">↗</i></a></li>
            <li><a href={k.linkedin} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><span dir="ltr">apex28dev</span><i aria-hidden="true">↗</i></a></li>
            <li><a href={`tel:${k.phone}`}><span>{b.phone}</span><span dir="ltr">{k.phoneDisplay}</span><i aria-hidden="true">↗</i></a></li>
            <li><a href={c.ui.nav.langHref}><span>{c.ui.nav.langName}</span><span>{c.ui.nav.lang}</span><i aria-hidden="true">↗</i></a></li>
          </ul>
        </section>

        <section className="tile t-dark contact" id="contact" aria-labelledby="contact-t">
          <h2 className="contact-title" id="contact-t">{b.contactTitle}</h2>
          <p className="contact-lead">{b.contactLead}</p>
          <a className="contact-mail" href={`mailto:${k.email}`} dir="ltr">{k.email}</a>
          <div className="hero-cta">
            <a className="btn btn-accent" href={`mailto:${k.email}`}>{b.nav.contact}</a>
            <a className="btn btn-ghost" href="/Zuhair-Saleh-CV.pdf" download>{b.cv}</a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>© 2026 {c.name}</span>
        <span>{b.footer}</span>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
