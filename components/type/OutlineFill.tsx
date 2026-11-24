"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, type TextTag, bindRef } from "@/lib/typography";
import { AccentText } from "./AccentText";

/**
 * Wireframe → live, in type: the line starts as a 1px outline and fills
 * solid from left to right as it enters. The solid layer is the real text
 * and is fully visible without JavaScript; the outline is a decorative copy.
 */
export function OutlineFill({
  text,
  as: Tag = "p",
  className,
  id,
  live,
  start = "top 82%",
}: {
  text: string;
  /** Chrome ice on its accent words (the footer call to action). */
  live?: boolean;
  /** When it fills (ScrollTrigger start). The last thing on a page never reaches the default. */
  start?: string;
  as?: TextTag;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const fill = el?.querySelector<HTMLElement>("[data-fill]");
      if (!el || !fill || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        fill,
        { clipPath: "inset(-10% 100% -10% 0)" },
        {
          clipPath: "inset(-10% 0% -10% 0)",
          duration: 1.3,
          ease: "power2.inOut",
          paused: true,
          // Once filled, drop the clip so accent-word glow is never cut off.
          onComplete: () => gsap.set(fill, { clearProps: "clipPath" }),
        },
      );
      const trigger = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tween.play() });
      return () => {
        trigger.kill();
        tween.kill();
        gsap.set(fill, { clearProps: "clipPath" });
      };
    },
    { scope: ref, dependencies: [text, start] },
  );

  return (
    <Tag ref={bindRef(ref)} id={id} className={["relative", className].filter(Boolean).join(" ")}>
      <span aria-hidden="true" className="outline-text pointer-events-none absolute inset-0">
        <AccentText text={text} live={live} />
      </span>
      <span data-fill="" className="relative block">
        <AccentText text={text} live={live} />
      </span>
    </Tag>
  );
}
