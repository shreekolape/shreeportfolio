"use client";

import { useRef, type HTMLAttributes } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, type TextTag, bindRef } from "@/lib/typography";

/**
 * The hero name's "assemble": every character slides in from a scattered
 * horizontal offset behind its own mask and locks into place (about 1.1s,
 * strong ease-out, staggered from the centre outward). Built from real text:
 * the element's aria-label holds the full string and the resting state is
 * fully legible, so nothing depends on the animation. "\n" starts a new line.
 */
export function AssembleText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  play = true,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "children"> & {
  text: string;
  as?: TextTag;
  className?: string;
  delay?: number;
  /** Hold the animation until this turns true (e.g. after the preloader). */
  play?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const label = text.replace(/\n/g, " ");

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !play || prefersReducedMotion()) return;
      const chars = el.querySelectorAll<HTMLElement>("[data-char]");
      const direction = () => (Math.random() < 0.5 ? -1 : 1);
      gsap.from(chars, {
        xPercent: () => direction() * gsap.utils.random(80, 170),
        duration: 1.1,
        delay,
        ease: "expo.out",
        stagger: { each: 0.035, from: "center" },
      });
    },
    { scope: ref, dependencies: [text, play, delay] },
  );

  return (
    <Tag ref={bindRef(ref)} aria-label={label} className={className} {...rest}>
      {text.split("\n").map((line, l) => (
        <span key={l} aria-hidden="true" className="block">
          {line.split(" ").map((word, w) => (
            <span key={w}>
              {w > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch, c) => (
                  // Each character sits in its own mask; the slight padding keeps wide glyphs unclipped.
                  <span key={c} className="-mx-[0.03em] inline-block overflow-hidden px-[0.03em] align-top">
                    <span data-char="" className="inline-block">
                      {ch}
                    </span>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
