"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type MouseEvent } from "react";
import { home } from "@/content/home";
import { site } from "@/content/site";
import type { Project } from "@/content/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { isLive, statusWord } from "@/lib/projectStatus";
import { SHEET_EASE } from "@/lib/sheetEase";
import { projectSheet } from "@/lib/sheets";
import { usePageTransition } from "@/providers/TransitionProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { BrowserFrame, hostname } from "@/components/ui/BrowserFrame";
import { Chip } from "@/components/ui/Chip";

/**
 * Selected Work as a stack of drawing sheets. Each sheet is sticky a little
 * lower than the one before, so their top edges pile up; as the next one slides
 * over, the one under it shrinks and dims with the scroll. Clicking a sheet
 * zooms its screenshot into the case study. Without motion, and without
 * JavaScript, the sheets are simply listed.
 */
export function SheetStack({ projects }: { projects: readonly Project[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { navigateShared } = usePageTransition();
  const t = home.selectedWork;

  useGSAP(
    () => {
      const list = ref.current;
      if (!list) return;
      const mm = gsap.matchMedia();
      mm.add({ phone: "(max-width: 47.98rem)", motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
        if (!ctx.conditions?.motion) return;
        const phone = ctx.conditions.phone;
        const sheets = [...list.querySelectorAll<HTMLElement>("[data-sheet]")];
        const markers = [...list.querySelectorAll<HTMLElement>("[data-sheet-marker]")];
        sheets.slice(0, -1).forEach((sheet, i) => {
          const next = sheets[i + 1];
          gsap.fromTo(
            sheet,
            { scale: 1, "--dim": 0 },
            {
              scale: phone ? 0.95 : 0.92,
              // Phones only shrink the sheet underneath.
              "--dim": phone ? 0 : 1,
              ease: SHEET_EASE,
              transformOrigin: "50% 0%",
              scrollTrigger: {
                // The marker sits where the next sheet would be if it weren't sticky.
                trigger: markers[i + 1],
                start: "top bottom",
                end: () => `top ${parseFloat(getComputedStyle(next).top)}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const open = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const body = e.currentTarget.querySelector<HTMLElement>(".browser-body");
    const img = body?.querySelector("img");
    if (!body || !img?.currentSrc) return;
    e.preventDefault();
    navigateShared(href, body, img.currentSrc);
  };

  return (
    <ol ref={ref} className="sheet-stack">
      {projects.map((p, i) => {
        const href = `/work/${p.slug}`;
        return (
          <li key={p.slug} className="contents">
            <span aria-hidden="true" data-sheet-marker="" className="block" />
            <TransitionLink
              href={href}
              data-sheet=""
              data-cursor={site.cursor.view}
              onClick={(e) => open(e, href)}
              className="stack-sheet"
              style={{ "--i": i } as CSSProperties}
            >
              {[
                ["0%", "0%"],
                ["100%", "0%"],
                ["0%", "100%"],
                ["100%", "100%"],
              ].map(([left, top]) => (
                <span key={left + top} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />
              ))}
              <span aria-hidden="true" className="stack-dim" />
              <div className="stack-grid">
                <BrowserFrame host={hostname(p.liveUrl)} className="stack-frame">
                  {p.cover.src && (
                    <Image src={p.cover.src} alt={p.cover.alt} fill sizes="(min-width: 768px) 55vw, 90vw" className="object-cover object-top" />
                  )}
                </BrowserFrame>
                <div className="stack-text">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <p className="t-mono text-muted">
                        {t.sheetWord} {projectSheet(p.slug)}
                      </p>
                      <span aria-hidden="true" className="stack-numeral">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="t-h2 mt-4 font-display font-bold">{p.title}</h3>
                    <p className="t-mono mt-3 text-muted">{p.category}</p>
                    <p className="mt-6 text-muted">
                      {p.homeBlurb ? (
                        <>
                          <strong className="font-semibold text-ink">{p.homeBlurb.lead}</strong> {p.homeBlurb.body}
                        </>
                      ) : (
                        p.oneLiner
                      )}
                    </p>
                  </div>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Chip variant="status" live={isLive(p)} label={statusWord(p)} />
                    <Chip variant="status" label={t.viewCase} className="chip-link stack-cta" />
                  </div>
                </div>
              </div>
            </TransitionLink>
          </li>
        );
      })}
    </ol>
  );
}
