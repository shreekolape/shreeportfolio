"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, type TextTag, bindRef } from "@/lib/typography";

/**
 * Big display titles tighten very slightly (letter-spacing -0.02em → -0.045em)
 * as they scroll toward the centre of the screen. Without JavaScript or under
 * reduced motion they keep their token tracking.
 */
export function TrackingBreath({ children, as: Tag = "div", className }: { children: ReactNode; as?: TextTag; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { letterSpacing: "-0.02em" },
        {
          letterSpacing: "-0.045em",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <Tag ref={bindRef(ref)} className={className}>
      {children}
    </Tag>
  );
}
