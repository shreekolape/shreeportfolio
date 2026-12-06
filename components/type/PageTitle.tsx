"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHeroCue } from "@/hooks/useHeroCue";
import { useSweep } from "@/hooks/useSweep";
import { fitEm, leftBearing } from "@/lib/fitText";
import { prefersReducedMotion, stripAccents } from "@/lib/typography";
import { AccentText } from "./AccentText";

/**
 * Every page's opening: the giant title set edge to edge across the content
 * width on one line (no label stacked above it), then anything passed as
 * children underneath. "\n" in the title is a space on
 * desktop (or `join`) and a line break on small screens, where the longest
 * line fits the width. `rest` is the end of a long name, set small under it. The title rises out of a mask only while the page curtain (or the
 * preloader) covered it, so a fresh load never flashes it away.
 */
export function PageTitle({
  title,
  join = " ",
  rest,
  tone = "paper",
  children,
}: {
  title: string;
  /** What stands between the title's lines when they share one. */
  join?: string;
  rest?: string;
  /** The page it sits on: ink letters on paper, or paper letters on an ink page. */
  tone?: "paper" | "ink";
  children?: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { ready, covered } = useHeroCue();
  useSweep(ref, { ready });
  const lines = title.split("\n");
  const bearing = lines.length === 1 ? leftBearing(title) : 0;
  const style = {
    "--fit-em": fitEm(lines.join(join)) - bearing,
    "--fit-em-sm": Math.max(...lines.map(fitEm)) - bearing,
  } as CSSProperties;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !ready || !covered || prefersReducedMotion()) return;
      el.setAttribute("data-masking", "");
      const tween = gsap.from(el.querySelectorAll("[data-line]"), {
        yPercent: 105,
        duration: 1,
        ease: "expo.out",
        stagger: 0.07,
        onComplete: () => el.removeAttribute("data-masking"),
      });
      return () => {
        tween.kill();
        el.removeAttribute("data-masking");
      };
    },
    { scope: ref, dependencies: [ready, covered] },
  );

  return (
    <header>
      <div className="fit-box">
        <h1 ref={ref} aria-label={stripAccents([lines.join(join), rest].filter(Boolean).join(" "))} className={`fit-text fit-title ${tone === "ink" ? "wm-lines-ink" : "wm-lines-paper"}`} style={style}>
          {lines.map((line, i) => (
            <span key={line} aria-hidden="true" className="fit-line" style={bearing ? { marginLeft: `${-bearing}em` } : undefined}>
              {i > 0 && join && <span className="max-md:hidden">{join}</span>}
              <span className="line-mask !inline-block align-top">
                <span data-line="" data-wm="" className="inline-block">
                  <AccentText text={line} />
                </span>
              </span>
            </span>
          ))}
          {rest && (
            <span aria-hidden="true" className="title-rest">
              {rest}
            </span>
          )}
        </h1>
      </div>
      {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
    </header>
  );
}
