"use client";

import { useRef } from "react";
import type { MarkupArrow, MarkupNoteData } from "@/content/notes";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, typeset, type TextTag, bindRef } from "@/lib/typography";

/** Hand-drawn arrows: a loose shaft and a two-stroke head. "right" mirrors "left". */
const ARROWS: Record<MarkupArrow, { viewBox: string; width: number; height: number; shaft: string; head: string }> = {
  down: { viewBox: "0 0 40 56", width: 40, height: 56, shaft: "M8 3 C 22 8, 31 22, 22 50", head: "M13 42 L22 51 L28 39" },
  left: { viewBox: "0 0 64 36", width: 64, height: 36, shaft: "M60 6 C 46 3, 22 8, 6 24", head: "M8 12 L5 25 L18 27" },
  right: { viewBox: "0 0 64 36", width: 64, height: 36, shaft: "M60 6 C 46 3, 22 8, 6 24", head: "M8 12 L5 25 L18 27" },
};

/**
 * A handwritten markup note (Kalam in --markup, rotated about -3°), with an
 * optional hand-drawn arrow that draws itself once when it enters the
 * viewport. The text is real text; the arrow is decorative and is fully
 * drawn without JavaScript or under reduced motion.
 */
export function MarkupNote({
  note,
  as: Tag = "p",
  className = "",
}: {
  note: MarkupNoteData;
  as?: TextTag;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const arrow = note.arrow ? ARROWS[note.arrow] : null;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !arrow || prefersReducedMotion()) return;
      const [shaft, head] = el.querySelectorAll<SVGPathElement>("path");
      gsap.set([shaft, head], { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap
        .timeline({ paused: true })
        .to(shaft, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" })
        .to(head, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out" }, "-=0.05");
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => tl.play() });
      return () => {
        trigger.kill();
        tl.kill();
        gsap.set([shaft, head], { clearProps: "strokeDasharray,strokeDashoffset" });
      };
    },
    { scope: ref, dependencies: [note.text, note.arrow] },
  );

  const layout =
    note.arrow === "down"
      ? "inline-flex flex-col items-start gap-1"
      : note.arrow === "left"
        ? "inline-flex flex-row-reverse items-end gap-2"
        : "inline-flex items-end gap-2";

  return (
    <Tag ref={bindRef(ref)} className={`markup-note ${layout} ${className}`}>
      <span>{typeset(note.text)}</span>
      {arrow && (
        <svg
          aria-hidden="true"
          viewBox={arrow.viewBox}
          width={arrow.width}
          height={arrow.height}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 ${note.arrow === "down" ? "ml-6" : ""} ${note.arrow === "right" ? "-scale-x-100" : ""}`}
        >
          <path d={arrow.shaft} pathLength={1} />
          <path d={arrow.head} pathLength={1} />
        </svg>
      )}
    </Tag>
  );
}
