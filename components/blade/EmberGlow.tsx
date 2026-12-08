"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Desktop with a mouse and motion allowed: the glow scrubs in. Everything else gets it static. */
const SCRUB_QUERY = "(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * The ember: warm light rising from the top edge of an ink band, like light
 * catching a blade at a forge. The site's only gradient besides the
 * wordmarks. It sits behind the band's content and its blade edge, and on
 * desktop it scrubs in as the band enters (opacity 0 → 1, scale 0.85 → 1
 * from the top centre). Phones and reduced motion get it static.
 * Place it as a direct child of the (positioned) band.
 */
export function EmberGlow({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const band = el?.parentElement?.parentElement;
      if (!el || !band) return;
      const mm = gsap.matchMedia();
      mm.add(SCRUB_QUERY, () => {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 30%", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span aria-hidden="true" className={`ember-clip ${className}`}>
      <span ref={ref} className="ember" />
    </span>
  );
}
