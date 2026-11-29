import type { Content } from "@/content";

export default function Footer({ c }: { c: Content }) {
  const f = c.ui.footer;
  const k = c.contact;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-id">
            <p className="footer-name"><span className="brand-mark" aria-hidden="true" />{c.name}</p>
            <p className="footer-role">{c.title} · {c.positioning}</p>
          </div>
          <div className="footer-col">
            <p className="footer-h">{f.reach}</p>
            <a href={`mailto:${k.email}`} dir="ltr">{k.email}</a>
            <a href={`tel:${k.phone}`} dir="ltr">{k.phoneDisplay}</a>
          </div>
          <div className="footer-col">
            <p className="footer-h">{f.elsewhere}</p>
            <a href={k.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={k.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={c.ui.nav.langHref}>{c.ui.nav.lang}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {c.name} · {f.built}</span>
          <a href="#top" className="footer-up">{f.top} <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
