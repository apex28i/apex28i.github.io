import type { Content } from "@/content";

export default function Footer({ c }: { c: Content }) {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <span>© {new Date().getFullYear()} {c.name} · {c.ui.footer.built}</span>
        <span className="footer-links">
          <a href={c.contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={c.contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${c.contact.email}`}>Email</a>
          <a href={c.ui.nav.langHref}>{c.ui.nav.lang}</a>
        </span>
      </div>
    </footer>
  );
}
