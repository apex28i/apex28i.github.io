import type { Content } from "@/content";
import CopyEmail from "./CopyEmail";

export default function Contact({ c }: { c: Content }) {
  const k = c.contact;
  const u = c.ui.contact;
  const rows = [
    [u.email, k.email, `mailto:${k.email}`],
    [u.phone, k.phoneDisplay, `tel:${k.phone}`],
    ["GitHub", "github.com/apex28i", k.github],
    ["LinkedIn", "linkedin.com/in/apex28dev", k.linkedin],
  ] as const;
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">{u.kicker}</p>
          <h2 className="h2 h2-xl">{u.title}</h2>
          <p className="lede">{u.lede}</p>
        </div>
        <ul className="contact-list">
          {rows.map(([label, text, href], i) => (
            <li key={href} className="reveal" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
              <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="c-label">{label}</span>
                <span className="c-text" dir="ltr">{text}</span>
                <span className="c-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="contact-cta">
          <a className="btn btn-primary" href="/Zuhair-Saleh-CV.pdf" download data-magnetic>{u.cv}</a>
          <CopyEmail email={k.email} label={u.copy} done={u.copied} />
        </div>
      </div>
    </section>
  );
}
