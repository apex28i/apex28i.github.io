import data from "@/content/data.json";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <span>© {new Date().getFullYear()} {data.name}</span>
        <span className="footer-links">
          <a href={data.contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={data.contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${data.contact.email}`}>Email</a>
        </span>
      </div>
    </footer>
  );
}
