"use client";
import { useEffect, useState } from "react";
import type { Content } from "@/content";

/** A book's running head: name on one side, the current chapter on the other.
    One IntersectionObserver, no scroll listeners. */
export default function RunningHead({ c }: { c: Content }) {
  const m = c.mono;
  const [onCover, setOnCover] = useState(true);
  const [chapter, setChapter] = useState("");

  useEffect(() => {
    const cover = document.getElementById("cover");
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.target === cover) setOnCover(e.isIntersecting);
          else if (e.isIntersecting) setChapter((e.target as HTMLElement).dataset.chapter || "");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    if (cover) io.observe(cover);
    chapters.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={`head ${onCover ? "head-cover" : ""}`}>
      <a href="#cover" className="head-name" aria-label={m.top}>Zuhair Saleh</a>
      <span className="head-chapter" aria-live="polite">{onCover ? "" : chapter}</span>
      <nav className="head-links" aria-label="Edition and CV">
        <a href={c.ui.nav.langHref} hrefLang={c.ui.nav.langHref === "/" ? "en" : "ar"}>{m.otherEdition}</a>
        <a href="/Zuhair-Saleh-CV.pdf" download>CV</a>
      </nav>
    </header>
  );
}
