"use client";

import { useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { AccentText } from "./AccentText";

/**
 * Wireframe → live, in type: the line starts as a 1px outline and fills
 * solid from left to right as it enters. The solid layer is the real text
 * and is fully visible without JavaScript; the outline is a decorative copy.
 */
export function OutlineFill({ text, as: Tag = "p", className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const fill = el?.querySelector<HTMLElement>("[data-fill]");
      if (!el || !fill || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        fill,
        { clipPath: "inset(-10% 100% -10% 0)" },
        { clipPath: "inset(-10% 0% -10% 0)", duration: 1.3, ease: "power2.inOut", paused: true },
      );
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 82%", once: true, onEnter: () => tween.play() });
      return () => trigger.kill();
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={ref} className={["relative", className].filter(Boolean).join(" ")}>
      <span aria-hidden="true" className="outline-text pointer-events-none absolute inset-0">
        <AccentText text={text} />
      </span>
      <span data-fill="" className="relative block">
        <AccentText text={text} />
      </span>
    </Tag>
  );
}
