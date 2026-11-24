"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { home } from "@/content/home";
import { lab, type LabDemo } from "@/content/lab";
import { site } from "@/content/site";
import { fitEm } from "@/lib/fitText";
import { BlurReveal } from "@/components/type/BlurReveal";
import { GhostWord } from "@/components/type/GhostWord";
import { Chip } from "@/components/ui/Chip";

/**
 * The Lab: three concept demos on black. Hovering, focusing or tapping a card
 * floods the whole section with that demo's palette.
 */
export function Lab() {
  const [active, setActive] = useState<LabDemo | null>(null);
  const flood = active
    ? ({ "--flood-bg": active.palette.bg, "--flood-text": active.palette.text } as CSSProperties)
    : undefined;

  return (
    <section aria-labelledby="lab-heading" className="lab relative overflow-hidden" style={flood}>
      <GhostWord text={home.ghost.lab} em={fitEm(home.ghost.lab)} className="lab-ghost top-10" />
      <div className="wrap relative py-24 sm:py-36">
        <BlurReveal id="lab-heading" as="h2" text={lab.heading} className="t-display font-display font-bold uppercase" />
        <div className="sheet mt-6">
          <p className="t-lead col-span-full md:col-span-6 lg:col-span-6">{lab.line}</p>
        </div>
        <ul className="sheet mt-14 gap-y-12" onPointerLeave={() => setActive(null)}>
          {lab.demos.map((demo) => (
            <li
              key={demo.slug}
              className="col-span-full lg:col-span-4"
              onPointerEnter={() => setActive(demo)}
              onFocus={() => setActive(demo)}
              onBlur={() => setActive(null)}
            >
              <article>
                <Cover demo={demo} />
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="t-h3 font-display font-bold">{demo.name}</h3>
                  <p className="t-mono">{demo.industry}</p>
                </div>
                <p className="mt-2">{demo.idea}</p>
                {demo.href ? (
                  <Chip variant="link" href={demo.href} label={site.cursor.liveDemo} data-cursor={site.cursor.liveDemo} className="mt-5" />
                ) : (
                  <Chip variant="status" label={lab.comingSoon} className="mt-5" />
                )}
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Until a demo has a real cover: its name and idea, set over a motif in its own palette. */
function Cover({ demo }: { demo: LabDemo }) {
  const { bg, text, accent } = demo.palette;
  const name = demo.name.split(" ")[0];
  if (demo.cover) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={demo.cover.src} alt={demo.cover.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <div className="lab-cover" style={{ background: bg, color: text }}>
      <svg aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <Motif slug={demo.slug} text={text} accent={accent} />
      </svg>
      <div aria-hidden="true" className="lab-cover-name" style={{ background: bg }}>
        <div className="fit-box">
          <p className="fit-text" style={{ "--fit-em": Math.max(fitEm(name), 6) } as CSSProperties}>
            {name}
          </p>
        </div>
      </div>
    </div>
  );
}

function Motif({ slug, text, accent }: { slug: LabDemo["slug"]; text: string; accent: string }) {
  if (slug === "kova") {
    // Contour lines of a mountain, climbing to 1,800 metres.
    return (
      <g fill="none" stroke={text} strokeOpacity="0.4">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${-20 + i * 12} ${310 - i * 4}C ${90 + i * 10} ${250 - i * 6}, ${150 + i * 9} ${70 + i * 22}, ${222} ${40 + i * 26} S ${330 - i * 6} ${230 - i}, ${430 - i * 12} ${300 - i * 3}`} />
        ))}
        <circle cx="222" cy="40" r="7" fill={accent} stroke="none" />
      </g>
    );
  }
  if (slug === "tvacha") {
    // Layers of skin, section by section.
    return (
      <g fill="none" stroke={text} strokeOpacity="0.35">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M-10 ${60 + i * 28} C 70 ${40 + i * 28}, 130 ${84 + i * 28}, 210 ${62 + i * 28} S 340 ${36 + i * 28}, 410 ${64 + i * 28}`} />
        ))}
        <circle cx="300" cy="90" r="46" fill={accent} stroke="none" opacity="0.85" />
      </g>
    );
  }
  // Warp and weft.
  return (
    <g>
      {Array.from({ length: 21 }, (_, i) => (
        <rect key={`w${i}`} x={i * 20} y="0" width="9" height="300" fill={accent} opacity={i % 4 ? 0.55 : 1} />
      ))}
      {Array.from({ length: 15 }, (_, i) => (
        <path key={`f${i}`} d={`M0 ${i * 21 + 6}H400`} stroke={text} strokeWidth="4" strokeDasharray="20 20" strokeDashoffset={i % 2 ? 20 : 0} opacity="0.8" />
      ))}
    </g>
  );
}
