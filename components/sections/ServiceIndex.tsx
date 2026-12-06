"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { home } from "@/content/home";
import { getDemo } from "@/content/lab";
import { getProject } from "@/content/projects";
import type { WhatIDoRow } from "@/content/types";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { afterReveal, appState } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/typography";
import { Chip } from "@/components/ui/Chip";
import { hostname } from "@/components/ui/BrowserFrame";

/** "03.1": the services are section 03 on the home page. */
const num = (i: number) => `03.${i + 1}`;
const pad = (i: number) => String(i + 1).padStart(2, "0");
/** Where the active row sits while scrolling: 45% down the viewport. */
const FOLLOW_AT = 0.45;
/** A row must be this much nearer than the current one to take over (no flicker at the boundary). */
const HYSTERESIS = 24;
const DESKTOP = "(min-width: 64rem)";
const FINE = "(min-width: 64rem) and (hover: hover) and (pointer: fine)";

const SIZES = "(min-width: 80rem) 45vw, (min-width: 64rem) 40vw, 100vw";

/**
 * The browser bar's label: the real hostname when the linked project or demo
 * is online, otherwise the row's own source line ("KOVA (concept)", "concept mockup").
 */
function hostOf(row: WhatIDoRow): string {
  const [, kind, slug] = row.proof?.href.split("/") ?? [];
  const url = kind === "work" ? getProject(slug)?.liveUrl : kind === "lab" ? getDemo(slug)?.liveUrl : null;
  return hostname(url ?? null) ?? row.source;
}

/** The mini browser bar: three dots and the host, in mono. */
function Bar({ host }: { host: string }) {
  return (
    <div aria-hidden="true" className="ci-bar">
      <span className="browser-dots">
        <i />
        <i />
        <i />
      </span>
      <span className="ci-host">{host}</span>
    </div>
  );
}

function Shot({ row, sizes, className = "" }: { row: WhatIDoRow; sizes: string; className?: string }) {
  if (!row.mockup.src) return null;
  return <Image src={row.mockup.src} alt={row.mockup.alt} fill sizes={sizes} className={`object-cover object-top ${className}`} />;
}

/**
 * Things I can build, as the Cut Index. On entering, each row's hairline is
 * cut from left to right with a chrome head riding its front, and the titles
 * rise. Desktop: the active row follows the scroll (or the mouse, while it is
 * over the list) and opens to its description and deliverables; the sticky
 * preview cuts the new image in over the old one and rolls the big number.
 * Below 1024 px: an accordion, one row open at a time, tap to open or close.
 * Without JavaScript every row is open and every word is readable.
 */
export function ServiceIndex() {
  const { rows, tags, comingSoon } = home.whatIDo;
  const desktop = useMediaQuery(DESKTOP, true);
  const fine = useMediaQuery(FINE, false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [js, setJs] = useState(false);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  /** The image under the one being cut in, so the frame is never blank. */
  const [under, setUnder] = useState<number | null>(null);
  const [cuts, setCuts] = useState(0);
  const hovering = useRef(false);
  const activeRef = useRef(0);

  // Collapse (JavaScript is here) and arm the entrance only if it can be seen happening.
  useEffect(() => {
    const root = rootRef.current;
    const id = requestAnimationFrame(() => setJs(true));
    if (!root || prefersReducedMotion()) return () => cancelAnimationFrame(id);
    const belowFold = root.getBoundingClientRect().top > window.innerHeight * 0.85;
    if (!belowFold && !appState.navigated) return () => cancelAnimationFrame(id);
    root.setAttribute("data-armed", "");
    let cancel = () => {};
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cancel = afterReveal(() => {
          root.setAttribute("data-in", "");
          // Once every line is cut and every title has risen, interactions take over.
          timer = window.setTimeout(() => root.setAttribute("data-settled", ""), 1100 + rows.length * 120 + 300);
        });
      },
      { threshold: 0.15 },
    );
    io.observe(root);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      cancel();
      window.clearTimeout(timer);
    };
  }, [rows.length]);

  const activate = useCallback((i: number) => {
    const prev = activeRef.current;
    if (i === prev) return;
    activeRef.current = i;
    setUnder(prev);
    setActive(i);
    setCuts((c) => c + 1);
  }, []);

  // Desktop with a mouse: the row nearest 45% of the viewport is active, read once per frame.
  useEffect(() => {
    if (!fine) return;
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    const pick = () => {
      frame = 0;
      if (hovering.current) return;
      const heads = [...list.querySelectorAll<HTMLElement>("[data-head]")];
      const box = list.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const mid = window.innerHeight * FOLLOW_AT;
      const dist = heads.map((h) => Math.abs(h.getBoundingClientRect().top + h.offsetHeight / 2 - mid));
      let best = activeRef.current;
      dist.forEach((d, i) => {
        if (d < dist[best] - HYSTERESIS) best = i;
      });
      if (best !== activeRef.current) activate(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [fine, activate]);

  const isOn = (i: number) => (desktop ? i === active : open === i);

  return (
    <div ref={rootRef} className="cut-index sheet" data-js={js ? "" : undefined}>
      <ol
        ref={listRef}
        className="ci-list col-span-full lg:col-span-7 xl:col-span-6"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
      >
        {rows.map((row, i) => {
          const on = isOn(i);
          return (
            <li key={row.title} className="ci-row" data-on={on ? "" : undefined} style={{ "--d": `${i * 120}ms` } as CSSProperties}>
              <span aria-hidden="true" className="ci-line" />
              <span aria-hidden="true" className="ci-track">
                <span className="ci-shine" />
              </span>
              <h3>
                <button
                  type="button"
                  data-head=""
                  className="ci-head"
                  aria-expanded={on}
                  aria-controls={`service-${i}`}
                  // Real mouse movement only: when a row above collapses, the list slides
                  // under a still pointer, and that must not open the next row along.
                  onPointerMove={(e) => {
                    if (e.pointerType === "mouse" && fine && (e.movementX || e.movementY)) activate(i);
                  }}
                  onFocus={() => desktop && activate(i)}
                  onClick={() => {
                    if (desktop) activate(i);
                    else setOpen((o) => (o === i ? null : i));
                  }}
                >
                  <span aria-hidden="true" className="t-mono ci-num">
                    {num(i)}
                  </span>
                  <span className="ci-mask">
                    <span className="ci-title">{row.title}</span>
                  </span>
                  <span aria-hidden="true" className="ci-arrow">
                    →
                  </span>
                </button>
              </h3>
              <div id={`service-${i}`} className="ci-body">
                <div className="ci-body-inner">
                  <div className="ci-shot">
                    <Bar host={hostOf(row)} />
                    <div className="ci-screen">
                      <Shot row={row} sizes={SIZES} />
                    </div>
                  </div>
                  <p className="ci-text">{row.body}</p>
                  <p className="t-mono ci-deliverables">{row.deliverables}</p>
                  {(row.comingSoon || row.tag || row.proof) && (
                    <div className="ci-chips">
                      {row.comingSoon && <Chip label={comingSoon} />}
                      {!row.comingSoon && row.tag && <Chip label={tags[row.tag]} />}
                      {row.proof && <Chip variant="link" href={row.proof.href} label={row.proof.label} />}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        <li aria-hidden="true" className="ci-row ci-end" style={{ "--d": `${rows.length * 120}ms` } as CSSProperties}>
          <span className="ci-line" />
          <span className="ci-track">
            <span className="ci-shine" />
          </span>
        </li>
      </ol>

      {/* Desktop: the sticky preview. Every image is stacked; the new one is cut in over the last. */}
      <div aria-hidden="true" className="ci-preview lg:col-span-5 lg:col-start-8 xl:col-span-6 xl:col-start-7">
        <div className="ci-frame">
          <Bar host={hostOf(rows[active])} />
          <div className="ci-screen">
            {rows.map((row, i) => (
              <div key={row.title} className="ci-image" data-on={i === active ? "" : undefined} data-under={i === under && i !== active ? "" : undefined}>
                <Shot row={row} sizes={SIZES} />
              </div>
            ))}
            {cuts > 0 && (
              <span key={cuts} className="ci-edge-track">
                <span className="ci-edge" />
              </span>
            )}
          </div>
          {[
            ["0%", "0%"],
            ["100%", "0%"],
            ["0%", "100%"],
            ["100%", "100%"],
          ].map(([left, top]) => (
            <span key={left + top} className="reg-mark frame-mark" style={{ left, top }} />
          ))}
        </div>
        <div className="ci-meta">
          <span className="ci-big-mask">
            <span key={active} className="ci-big font-display font-extrabold" data-roll={cuts > 0 ? "" : undefined}>
              {pad(active)}
            </span>
          </span>
          <span className="t-mono ci-caption">
            {rows[active].title}
            <span className="ci-source">{rows[active].source}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
