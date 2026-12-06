"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { appState, afterReveal } from "@/lib/motion";
import { bindRef, prefersReducedMotion, typeset, type TextTag } from "@/lib/typography";
import { AccentText } from "./AccentText";

const RISES: ReadonlySet<TextTag> = new Set(["h1", "h2"]);

/**
 * Headings (h1, h2) rise line by line out of a mask as they scroll in
 * (translateY 105% → 0, 0.9 s, 80 ms between lines). Body copy does not
 * animate: any other tag simply renders. Server-rendered in place, so a
 * heading already on screen at load is left alone, and without JavaScript or
 * under reduced motion every word is simply there. Transform only: no shift.
 */
export function TextRise({
  text,
  as: Tag = "p",
  className,
  id,
}: {
  text: string;
  as?: TextTag;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const rises = RISES.has(Tag);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || !rises || prefersReducedMotion()) return;
      if (!appState.navigated && el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
      if (!words.length) return;
      // Group words into visual lines: a new line starts when a word sits lower than the first of the current line.
      const lineOf: number[] = [];
      let line = 0;
      let top = words[0].getBoundingClientRect().top;
      for (const w of words) {
        const t = w.getBoundingClientRect().top;
        if (t - top > 4) {
          line += 1;
          top = t;
        }
        lineOf.push(line);
      }
      el.setAttribute("data-masking", "");
      const tween = gsap.fromTo(
        words,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: (i: number) => lineOf[i] * 0.08,
          paused: true,
          onComplete: () => el.removeAttribute("data-masking"),
        },
      );
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => afterReveal(() => tween.play()) });
      return () => {
        trigger.kill();
        tween.kill();
        gsap.set(words, { clearProps: "transform" });
        el.removeAttribute("data-masking");
      };
    },
    { scope: ref, dependencies: [text, rises] },
  );

  if (!rises) {
    return (
      <Tag id={id} className={className}>
        <AccentText text={text} />
      </Tag>
    );
  }

  // Typeset first: units joined by a non-breaking space stay one word.
  const words = typeset(text).split(" ");
  return (
    <Tag ref={bindRef(ref)} id={id} className={className}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="word-mask">
            <span data-word="" className="inline-block">
              <AccentText text={word} />
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
