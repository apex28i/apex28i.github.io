import { content, dirOf, type Locale } from "@/content";
import Nav from "./Nav";
import Hero from "./Hero";
import Work from "./Work";
import RequestPath from "./RequestPath";
import Experience from "./Experience";
import Contact from "./Contact";
import Reveal from "./Reveal";

export default function Site({ locale }: { locale: Locale }) {
  const c = content[locale];
  const dir = dirOf(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c.name,
    jobTitle: c.title,
    email: `mailto:${c.contact.email}`,
    telephone: c.contact.phone,
    url: `https://apex28i.github.io${locale === "ar" ? "/ar/" : "/"}`,
    sameAs: [c.contact.github, c.contact.linkedin],
    knowsAbout: c.skills.flatMap((s) => s.items),
  };
  return (
    <div className="site" dir={dir} lang={locale}>
      <a className="skip" href="#main">{locale === "ar" ? "انتقل إلى المحتوى" : "Skip to content"}</a>
      <Nav c={c} />
      <main id="main">
        <Hero c={c} rtl={dir === "rtl"} />
        <Work c={c} rtl={dir === "rtl"} />
        <RequestPath c={c} />
        <Experience c={c} />
      </main>
      <Contact c={c} />
      <Reveal />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
