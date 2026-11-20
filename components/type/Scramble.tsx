"use client";

import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion, type TextTag, bindRef } from "@/lib/typography";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
const DURATION_MS = 400;

/**
 * Decodes text through random glyphs into its final form (about 400ms) the
 * first time it scrolls into view, like a terminal. The real text is always
 * in the DOM (server-rendered and for screen readers); only an aria-hidden
 * copy animates. Reduced motion shows the final text instantly.
 */
export function Scramble({ text, as: Tag = "span", className }: { text: string; as?: TextTag; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const visibleRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const visible = visibleRef.current;
      if (!el || !visible || prefersReducedMotion()) return;

      let raf = 0;
      const run = () => {
        const start = performance.now();
        const frame = (now: number) => {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          const settled = Math.floor(progress * text.length);
          let out = "";
          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            out += i < settled || ch === " " || /[·—–.,:/°]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          visible.textContent = out;
          if (progress < 1) raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      };

      const trigger = ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: run });
      return () => {
        trigger.kill();
        cancelAnimationFrame(raf);
        visible.textContent = text;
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
