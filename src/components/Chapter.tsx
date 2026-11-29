import { roman, pad } from "./roman";

/** A chapter opener: Roman numeral, title, page number, then the chapter body. */
export default function Chapter({ id, n, title, intro, children, className = "" }: { id: string; n: number; title: string; intro?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`ch ${className}`} data-chapter={`${roman(n)}. ${title}`} aria-labelledby={`${id}-t`}>
      <header className="ch-head">
        <span className="ch-num">{roman(n)}</span>
        <h2 className="ch-title" id={`${id}-t`}>{title}</h2>
        <span className="ch-page">p. {pad(n + 1)}</span>
      </header>
      {intro && <p className="ch-intro">{intro}</p>}
      {children}
    </section>
  );
}
