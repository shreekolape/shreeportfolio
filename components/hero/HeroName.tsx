"use client";

import { useRef } from "react";
import { useHeroCue } from "@/hooks/useHeroCue";
import { useSweep } from "@/hooks/useSweep";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * The giant hero name, ink fading down the letters. Its lines rise out of a
 * mask only while something covered the screen (preloader or page
 * transition), so a repeat-visit reload never hides it; then the glint
 * sweeps once (and again on hover). The text is always there without JavaScript.
 */
export function HeroName({ name }: { name: string }) {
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
    <h1 ref={ref} id="hero-heading" aria-label={name} className="hero-name wm-lines-paper t-hero col-span-full font-display font-extrabold uppercase">
      {name.split(" ").map((line) => (
        <span key={line} aria-hidden="true" className="line-mask">
          <span data-line="" data-wm="" className="inline-block">
            {line}
          </span>
        </span>
      ))}
    </h1>
  );
}
