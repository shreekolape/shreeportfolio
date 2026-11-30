"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { home } from "@/content/home";
import type { WhatIDoRow } from "@/content/types";
import { caseStudyLabels as L } from "@/content/labels";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { Chip } from "@/components/ui/Chip";
import { CutReveal } from "@/components/blade/CutReveal";

const pad = (i: number) => String(i + 1).padStart(2, "0");
/** "03.1": the services are section 03 on the home page. */
const num = (i: number) => `03.${i + 1}`;

function Shot({ row, sizes }: { row: WhatIDoRow; sizes: string }) {
  return row.mockup.src ? <Image src={row.mockup.src} alt={row.mockup.alt} fill sizes={sizes} className="object-cover object-top" /> : null;
}

/**
 * Things I can build, as an editorial index. Desktop: the list beside a sticky
 * preview that cross-fades to the active row (hovered or focused). Below
 * 1024 px: an accordion, one row open at a time, all closed at first. Without
 * JavaScript every row is open, so every word is readable.
 */
export function ServiceIndex() {
  const { rows, tags, comingSoon } = home.whatIDo;
  const desktop = useMediaQuery("(min-width: 64rem)", true);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const tag = (row: WhatIDoRow): ReactNode => {
    if (row.comingSoon) return <Chip label={comingSoon} className="index-tag" />;
    if (row.tag) return <Chip label={tags[row.tag]} className="index-tag" />;
    return null;
  };

  return (
    <div className="service-index" data-ready={ready ? "" : undefined}>
      <ol className="index-list">
        {rows.map((row, i) => {
          const on = desktop ? i === active : open === i;
          return (
            <li
              key={row.title}
              className="index-row"
              data-on={on ? "" : undefined}
              data-soon={row.comingSoon ? "" : undefined}
              onPointerEnter={() => desktop && setActive(i)}
              onFocus={() => desktop && setActive(i)}
            >
              <h3>
                <button
                  type="button"
                  className="index-head"
                  aria-expanded={desktop ? undefined : open === i}
                  aria-controls={`service-${i}`}
                  onClick={() => !desktop && setOpen((o) => (o === i ? null : i))}
                >
                  <span aria-hidden="true" className="t-mono index-number">
                    {num(i)}
                  </span>
                  <span className="index-title">{row.title}</span>
                  {tag(row)}
                  <span aria-hidden="true" className="index-arrow">
                    →
                  </span>
                </button>
              </h3>
              <div id={`service-${i}`} className="index-body">
                <div className="index-shot">
                  <BrowserFrame>
                    <Shot row={row} sizes="100vw" />
                  </BrowserFrame>
                </div>
                <p className="t-small text-muted">{row.body}</p>
                {row.proof && <Chip variant="link" href={row.proof.href} label={row.proof.label} className="index-proof" />}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Desktop: the preview, holding every image so a change is only a cross-fade. */}
      <div aria-hidden="true" className="index-preview">
        <figure className="index-figure">
          <div className="relative">
            <BrowserFrame>
              <CutReveal fast cue={active} className="absolute inset-0">
                <div className="absolute inset-0">
                  {rows.map((row, i) => (
                    <div key={row.title} className="index-image" data-on={i === active ? "" : undefined}>
                      <Shot row={row} sizes="40vw" />
                    </div>
                  ))}
                </div>
              </CutReveal>
            </BrowserFrame>
            {[
              ["0%", "0%"],
              ["100%", "0%"],
              ["0%", "100%"],
              ["100%", "100%"],
            ].map(([left, top]) => (
              <span key={left + top} className="reg-mark frame-mark" style={{ left, top }} />
            ))}
          </div>
          <figcaption className="t-mono mt-4 text-muted">
            {L.figure} {pad(active)} — {rows[active].title} · {rows[active].source}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
