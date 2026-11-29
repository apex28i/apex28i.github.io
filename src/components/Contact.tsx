import data from "@/content/data.json";
import CopyEmail from "./CopyEmail";

export default function Contact() {
  const c = data.contact;
  const rows = [
    ["Email", c.email, `mailto:${c.email}`],
    ["Phone", c.phoneDisplay, `tel:${c.phone}`],
    ["GitHub", "github.com/apex28i", c.github],
    ["LinkedIn", "linkedin.com/in/apex28dev", c.linkedin],
  ] as const;
  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <div data-reveal className="reveal">
          <p className="kicker">06 / Contact</p>
          <h2 className="h2 h2-xl">Let's build something solid.</h2>
          <p className="lede">I'm open to professional opportunities. The fastest way to reach me is by email.</p>
        </div>
        <ul className="contact-list">
          {rows.map(([label, text, href], i) => (
            <li key={label} className="reveal" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="c-label">{label}</span>
                <span className="c-text">{text}</span>
                <span className="c-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="contact-cta">
          <a className="btn btn-primary" href="/Apex-CV.pdf" download>Download CV (PDF)</a>
          <CopyEmail email={c.email} />
        </div>
      </div>
    </section>
  );
}
