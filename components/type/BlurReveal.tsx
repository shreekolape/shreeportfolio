"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { appState } from "@/lib/motion";
import { bindRef, prefersReducedMotion, typeset, type TextTag } from "@/lib/typography";
import { AccentText } from "./AccentText";

/**
 * Blur to sharp: the text reveals word by word (blur 10px to 0, opacity 0.3
 * to 1, 40ms per word) as it scrolls into view. Server-rendered sharp:
 * JavaScript blurs it only when it will also play the reveal, so text already
 * on screen at load is left alone and reduced motion sees it instantly.
 * Never combine with the masked line reveal on the same element.
 */
export function BlurReveal({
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

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (!appState.navigated && el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      const words = el.querySelectorAll<HTMLElement>("[data-blur]");
      const tween = gsap.fromTo(
        words,
        { filter: "blur(10px)", opacity: 0.3 },
        {
          filter: "blur(0px)",
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.04,
          paused: true,
          clearProps: "filter,opacity",
        },
      );
      const trigger = ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => tween.play() });
      return () => {
        trigger.kill();
        tween.kill();
        gsap.set(words, { clearProps: "filter,opacity" });
      };
    },
    { scope: ref, dependencies: [text] },
  );

  // Typeset first: units joined by a non-breaking space stay one word.
  const words = typeset(text).split(" ");
  return (
    <Tag ref={bindRef(ref)} id={id} className={className}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span data-blur="" className="inline-block">
            <AccentText text={word} />
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
