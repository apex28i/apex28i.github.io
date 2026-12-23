import type { Content } from "@/content";
import CopyEmail from "./CopyEmail";

export default function Contact({ c }: { c: Content }) {
  const k = c.contact;
  const u = c.ui.contact;
  const rows = [
    [u.phone, k.phoneDisplay, `tel:${k.phone}`],
    ["GitHub", "github.com/apex28i", k.github],
    ["LinkedIn", "linkedin.com/in/apex28dev", k.linkedin],
  ] as const;
  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <h2>{u.title}</h2>
        <p className="contact-lede">{u.lede}</p>
        <a className="mail" href={`mailto:${k.email}`} dir="ltr">{k.email}</a>
        <div className="contact-row">
          <div className="contact-cta">
            <CopyEmail email={k.email} label={u.copy} done={u.copied} />
            <a className="btn btn-line" href="/Zuhair-Saleh-CV.pdf" download>{u.cv}</a>
          </div>
          <ul>
            {rows.map(([label, text, href]) => (
              <li key={href}>
                <span>{label}</span>
                <a href={href} dir="ltr" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{text}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="foot">
          <span>© {new Date().getFullYear()} {c.ui.brand}</span>
          <a href="#top">{c.ui.footer.top}</a>
        </div>
      </div>
    </footer>
  );
}
