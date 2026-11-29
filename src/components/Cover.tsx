import type { Content } from "@/content";
import Seal from "./Seal";
import { roman, pad } from "./roman";

export type Toc = { id: string; n: number; title: string }[];

/** The book jacket: name, edition, monogram seal and the contents. */
export default function Cover({ c, toc }: { c: Content; toc: Toc }) {
  const m = c.mono;
  return (
    <section id="cover" className="cover" aria-label={c.name}>
      <div className="cover-grid" aria-hidden="true" />
      <div className="cover-top">
        <span>{m.portfolio}</span>
        <span>{m.volume} · {m.year}</span>
        <span>{m.edition}</span>
      </div>

      <h1 className="cover-name" dir="ltr">
        <span className="cn-1">Zuhair</span>
        <span className="cn-2"><em>Saleh</em></span>
      </h1>

      <div className="cover-bottom">
        <div className="cover-role">
          <p className="cover-title">{c.title}</p>
          <p className="cover-pos">{c.positioning}</p>
          <p className="cover-tag">{c.tagline}</p>
        </div>

        <Seal ring={m.seal} size={168} spin id="seal-cover">
          <span className="monogram" dir="ltr">Z<i>S</i></span>
        </Seal>

        <nav className="toc" aria-label={m.contents}>
          <p className="toc-h">{m.contents}</p>
          <ol>
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>
                  <span className="toc-n">{roman(t.n)}</span>
                  <span className="toc-t">{t.title}</span>
                  <span className="toc-dots" aria-hidden="true" />
                  <span className="toc-p">{pad(t.n + 1)}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <a href="#profile" className="cover-open">{m.scroll} <span aria-hidden="true">↓</span></a>
    </section>
  );
}
