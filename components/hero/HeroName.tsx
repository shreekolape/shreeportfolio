"use client";

import { useRef } from "react";
import { useHeroCue } from "@/hooks/useHeroCue";
import { useSweep } from "@/hooks/useSweep";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { Wordmark } from "@/components/brand/Wordmark";

/**
 * The giant k.shree wordmark, ink fading down the letters (its full stop solid saffron). It is decorative:
 * the <h1> itself reads the full heading from a visually hidden span. Its lines rise out of a
 * mask only while something covered the screen (preloader or page
 * transition), so a repeat-visit reload never hides it; then the glint
 * sweeps once (and again on hover). The text is always there without JavaScript.
 */
export function HeroName({ heading }: { heading: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { ready, covered } = useHeroCue();
  useSweep(ref, { ready });

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !ready || !covered || prefersReducedMotion()) return;
      el.setAttribute("data-masking", "");
      const tween = gsap.from(el.querySelectorAll("[data-line]"), {
        yPercent: 105,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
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
    <h1 ref={ref} id="hero-heading" className="hero-name col-span-full">
      <span className="sr-only">{heading}</span>
      <span aria-hidden="true" className="line-mask">
        <span data-line="" className="inline-block">
          <Wordmark tone="gradient-paper" decorative />
        </span>
      </span>
    </h1>
  );
}
