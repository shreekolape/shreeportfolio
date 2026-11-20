"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, type TextTag, bindRef } from "@/lib/typography";
import { AccentText } from "./AccentText";

/**
 * Section-title reveal: each line rises out of its own mask (yPercent
 * 100 → 0), once, as the title scrolls into view. Lines are set by hand
 * with "\n" in the content; accent markup (`*word*`) is supported.
 */
export function LineReveal({ text, as: Tag = "h2", className }: { text: string; as?: TextTag; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const lines = el.querySelectorAll<HTMLElement>("[data-line]");
      // Masks clip only while the reveal runs (see [data-masking] in globals.css).
      el.setAttribute("data-masking", "");
      const unmask = () => el.removeAttribute("data-masking");
      const tween = gsap.from(lines, {
        yPercent: 100,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.09,
        paused: true,
        onComplete: unmask,
      });
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => tween.play() });
      return () => {
        trigger.kill();
        unmask();
      };
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={bindRef(ref)} className={className}>
      {text.split("\n").map((line, i) => (
        <span key={i} className="line-mask">
          <span data-line="" className="block">
            <AccentText text={line} />
          </span>
        </span>
      ))}
    </Tag>
  );
}
