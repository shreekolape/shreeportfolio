"use client";

import { useRef } from "react";
import { ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { scramble } from "@/lib/scramble";
import { bindRef, prefersReducedMotion, type TextTag } from "@/lib/typography";
import { afterReveal } from "@/lib/motion";

/**
 * Decodes text through random glyphs into its final form (about 400ms) the
 * first time it scrolls into view, like a terminal. The real text is always
 * in the DOM (server-rendered and for screen readers); only an aria-hidden
 * copy animates. Reduced motion shows the final text instantly.
 */
export function Scramble({ text, as: Tag = "span", className }: { text: string; as?: TextTag; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const visibleRef = useRef<HTMLSpanElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      const visible = visibleRef.current;
      if (!el || !visible || prefersReducedMotion()) return;
      let cancel = () => {};
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => {
          cancel = afterReveal(() => {
            cancel = scramble(visible, text);
          });
        },
      });
      return () => {
        trigger.kill();
        cancel();
      };
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={bindRef(ref)} className={className}>
      <span className="sr-only">{text}</span>
      <span ref={visibleRef} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
