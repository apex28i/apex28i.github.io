"use client";
import { useState } from "react";
import type { Content } from "@/content";
import Logo from "./Logo";

/** Smaller products: each row opens in place with the full summary and stack. */
export default function OtherWork({ c }: { c: Content }) {
  const [open, setOpen] = useState(-1);
  const u = c.ui.projects;
  return (
    <div className="other">
      <div className="other-head">
        <h3>{u.other}</h3>
        <p>{u.otherCount}</p>
      </div>
      <ul>
        {c.other.map((p, i) => {
          const on = open === i;
          return (
            <li key={p.id} data-open={on}>
              <button type="button" className="row" aria-expanded={on} aria-controls={`more-${p.id}`} onClick={() => setOpen(on ? -1 : i)}>
                <Logo p={p} />
                <span className="row-id"><b>{p.name}</b><small>{p.kind}</small></span>
                <span className="row-sum">{p.short}</span>
                <span className="row-tags" dir="ltr">{p.tags}</span>
                <svg className="row-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12L12 2M4 2h8v8" /></svg>
              </button>
              <div className="more" id={`more-${p.id}`} role="region" aria-label={p.name}>
                <div>
                  <div className="more-in">
                    <p>{p.summary}</p>
                    <p className="mono" dir="ltr" aria-label={u.tech}>{p.stack.join(" · ")}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
