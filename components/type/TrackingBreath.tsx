"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * Big display titles tighten very slightly (letter-spacing -0.02em → -0.045em)
 * as they scroll toward the centre of the screen. Without JavaScript or under
 * reduced motion they keep their token tracking.
 */
export function TrackingBreath({ children, as: Tag = "div", className }: { children: ReactNode; as?: ElementType; className?: string }) {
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
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
