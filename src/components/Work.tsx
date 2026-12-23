import type { Content } from "@/content";
import Logo from "./Logo";
import OtherWork from "./OtherWork";
import { Darahim, Glambox, Mabiaati, Raf } from "./Diagrams";

type Project = Content["featured"][number] & { leadCard?: string };

function Card({ p, tone, children }: { p: Project; tone: "blue" | "white" | "ink"; children: React.ReactNode }) {
  return (
    <article className={`case case-${tone} case-${p.id}`} data-reveal>
      <div className="case-text">
        <header>
          <Logo p={p} />
          <div>
            <h3>{p.name}</h3>
            <p>{p.kind}</p>
          </div>
        </header>
        <p className="case-lead">{p.leadCard ?? p.lead}</p>
        <p className="case-sum">{p.card}</p>
      </div>
      <div className="case-viz" aria-hidden="true">{children}</div>
      <p className="case-tags" dir="ltr">{p.tags}</p>
    </article>
  );
}

export default function Work({ c, rtl }: { c: Content; rtl: boolean }) {
  const u = c.ui.projects;
  const [mab, dar, glam, raf] = c.featured;
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <div className="head">
          <h2>{u.title}</h2>
          <p>{u.lede}</p>
        </div>
        <div className="cases">
          <Card p={mab} tone="blue"><Mabiaati d={c.dg.mabiaati} rtl={rtl} /></Card>
          <Card p={dar} tone="white"><Darahim d={c.dg["darahim-box"]} /></Card>
          <Card p={glam} tone="white"><Glambox d={c.dg.glambox} /></Card>
          <Card p={raf} tone="ink"><Raf d={c.dg.raf} /></Card>
        </div>
        <OtherWork c={c} />
      </div>
    </section>
  );
}
