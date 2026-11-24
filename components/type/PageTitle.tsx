"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHeroCue } from "@/hooks/useHeroCue";
import { fitEm } from "@/lib/fitText";
import { prefersReducedMotion, stripAccents } from "@/lib/typography";
import { Annotation } from "./Annotation";
import { AccentText } from "./AccentText";

/**
 * Every page's opening: a mono sheet label, then the giant title set edge to
 * edge across the content width on one line. "\n" in the title is a space on
 * desktop and a line break on small screens, where the longest line fits the
 * width. The title rises out of a mask only while the page curtain (or the
 * preloader) covered it, so a fresh load never flashes it away.
 */
export function PageTitle({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { ready, covered } = useHeroCue();
  const lines = title.split("\n");
  const style = {
    "--fit-em": fitEm(lines.join(" ")),
    "--fit-em-sm": Math.max(...lines.map(fitEm)),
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Annotation as="p" text={label} className="text-neon" />
        {children}
      </div>
      <div className="fit-box mt-6">
        <h1 ref={ref} aria-label={stripAccents(lines.join(" "))} className="fit-text fit-title" style={style}>
          {lines.map((line, i) => (
            <span key={line} aria-hidden="true" className="fit-line">
              {i > 0 && <span className="max-md:hidden">{" "}</span>}
              <span className="line-mask !inline-block align-top">
                <span data-line="" className="inline-block">
                  <AccentText text={line} />
                </span>
              </span>
            </span>
          ))}
        </h1>
      </div>
    </header>
  );
}
