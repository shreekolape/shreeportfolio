"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { AccentText } from "./AccentText";
import { afterReveal } from "@/lib/motion";

export type StatementItem = { label: string; value: string };

/**
 * One typographic block (the display face at --t-h2, mixed case) with small mono
 * labels inline, each sitting on the cap line of the words after
 * it. The final text is server-rendered; on scroll, each visual line rises
 * out of its mask together (the masked line reveal, grouped by measured
 * line so it works at any width).
 */
export function AnnotatedStatement({ items, className = "" }: { items: readonly StatementItem[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
      if (!words.length) return;

      // Group words into visual lines: a new line starts when a word sits
      // more than half a line below the first word of the current line.
      const half = parseFloat(getComputedStyle(el).fontSize) * 0.45;
      const lineOf: number[] = [];
      let line = 0;
      let lineTop = words[0].parentElement!.getBoundingClientRect().top;
      for (const word of words) {
        const top = word.parentElement!.getBoundingClientRect().top;
        if (top - lineTop > half) {
          line += 1;
          lineTop = top;
        }
        lineOf.push(line);
      }

      el.setAttribute("data-masking", "");
      const unmask = () => el.removeAttribute("data-masking");
      const tween = gsap.from(words, {
        yPercent: 110,
        duration: 0.9,
        ease: "expo.out",
        stagger: (i: number) => lineOf[i] * 0.09,
        paused: true,
        onComplete: unmask,
      });
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => afterReveal(() => tween.play()) });
      return () => {
        trigger.kill();
        tween.kill();
        gsap.set(words, { clearProps: "transform" });
        unmask();
      };
    },
    { scope: ref, dependencies: [items] },
  );

  return (
    <p ref={ref} className={`t-statement font-medium ${className}`}>
      {items.map(({ label, value }, i) => {
        const [first, ...rest] = value.split(" ");
        return (
          <Fragment key={label}>
            {i > 0 && " "}
            {/* The label stays with the first word it labels (unless the two can't share a line at all). */}
            <span className="inline-block max-w-full align-baseline">
              <span className="word-mask statement-label">
                <span data-word="" className="inline-block">
                  {label}
                </span>
              </span>
              <Word text={first} />
            </span>
            {rest.map((word, j) => (
              <Fragment key={j}>
                {" "}
                <Word text={word} />
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </p>
  );
}

function Word({ text }: { text: string }) {
  return (
    <span className="word-mask">
      <span data-word="" className="inline-block">
        <AccentText text={text} />
      </span>
    </span>
  );
}
