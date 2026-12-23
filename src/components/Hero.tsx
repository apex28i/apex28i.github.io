import type { Content } from "@/content";
import Layers from "./Layers";
import Logo from "./Logo";

export default function Hero({ c, rtl }: { c: Content; rtl: boolean }) {
  const h = c.ui.hero;
  const all = [...c.featured, ...c.other];
  return (
    <section id="top" className="hero">
      <div className="wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="open-tag"><i aria-hidden="true" />{h.open}</p>
            <h1>
              {h.lines.map((l, i) => (
                <span key={l} className={i > 1 ? "blue" : ""} style={{ ["--i" as string]: i }}>{l} </span>
              ))}
            </h1>
            <p className="hero-role">{c.title} · {c.positioning}</p>
            <p className="hero-intro">{c.tagline}</p>
            <div className="hero-cta">
              <a className="btn btn-blue" href="#projects">{h.view}</a>
              <a className="link" href={`mailto:${c.contact.email}`}>{h.email}</a>
            </div>
          </div>
          <Layers c={c} rtl={rtl} />
        </div>

        <div className="products">
          <p>{c.ui.products}</p>
          <ul>
            {all.map((p) => (
              <li key={p.id}>
                <Logo p={p} />
                <span>{p.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
