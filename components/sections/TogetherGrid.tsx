"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { afterReveal, appState } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * The four items. As the grid scrolls in, each item's top hairline draws from
 * the left (staggered) and its title rises out of a mask; nothing else moves.
 * Server-rendered complete: without JavaScript, under reduced motion or when
 * it is already on screen at load, everything is simply there.
 */
export function TogetherGrid({ items }: { items: readonly { title: string; line: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (!appState.navigated && el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const rules = el.querySelectorAll(".together-rule");
      const titles = el.querySelectorAll("[data-rise]");
      gsap.set(rules, { scaleX: 0 });
      gsap.set(titles, { yPercent: 105 });
      el.setAttribute("data-masking", "");
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () =>
          afterReveal(() => {
            gsap.to(rules, { scaleX: 1, duration: 0.9, ease: "power3.inOut", stagger: 0.12 });
            gsap.to(titles, {
              yPercent: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.12,
              delay: 0.15,
              onComplete: () => el.removeAttribute("data-masking"),
            });
          }),
      });
      return () => trigger.kill();
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className="together-grid">
      {items.map((item, i) => (
        <li key={item.title} className="together-item">
          <span aria-hidden="true" className="together-rule" />
          <p className="together-num t-mono">{String(i + 1).padStart(2, "0")}</p>
          <h3 className="together-title">
            <span className="line-mask">
              <span data-rise="" className="block">
                {item.title}
              </span>
            </span>
          </h3>
          <p className="together-line">{item.line}</p>
        </li>
      ))}
    </ol>
  );
}
