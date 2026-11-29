import { content, dirOf, type Locale } from "@/content";
import Nav from "./Nav";
import Hero from "./Hero";
import Marquee from "./Marquee";
import About from "./About";
import Anatomy from "./Anatomy";
import Skills from "./Skills";
import Projects from "./Projects";
import Experience from "./Experience";
import Playground from "./Playground";
import Contact from "./Contact";
import Footer from "./Footer";
import Reveal from "./Reveal";
import Ambient from "./Ambient";
import CommandPalette from "./CommandPalette";
import Journey from "./JourneyLoader";
import Intro from "./Intro";
import Cursor from "./Cursor";
import SmoothScroll from "./SmoothScroll";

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
      <Intro />
      <Ambient />
      <Journey c={c} dir={dir} />
      <Nav c={c} />
      <main id="main">
        <Hero c={c} />
        <Marquee c={c} />
        <About c={c} />
        <Anatomy c={c} />
        <Skills c={c} />
        <Projects c={c} />
        <Experience c={c} />
        <Playground c={c} locale={locale} />
        <Contact c={c} />
      </main>
      <Footer c={c} />
      <Reveal />
      <CommandPalette c={c} />
      <Cursor />
      <SmoothScroll />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
