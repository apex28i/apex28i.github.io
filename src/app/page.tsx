import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import Marquee from "@/components/Marquee";
import Anatomy from "@/components/Anatomy";
import Ambient from "@/components/Ambient";
import CommandPalette from "@/components/CommandPalette";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Ambient />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Anatomy />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <Reveal />
      <CommandPalette />
    </>
  );
}
