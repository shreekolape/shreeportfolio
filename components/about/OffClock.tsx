"use client";

import { useRef, type CSSProperties } from "react";
import { ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { afterReveal, appState } from "@/lib/motion";
import { prefersReducedMotion, typeset } from "@/lib/typography";

/**
 * Off the clock: a hairline list. As it enters, each hairline is cut from the
 * left with a chrome head riding its front (the services' line draw, staggered)
 * and each title rises. Without JavaScript or motion it is simply there.
 */
export function OffClock({ rows }: { rows: ReadonlyArray<{ title: string; line: string }> }) {
  const ref = useRef<HTMLUListElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      // Already on screen at load: leave it drawn.
      if (!appState.navigated && el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      el.setAttribute("data-armed", "");
      let cancel = () => {};
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        once: true,
        onEnter: () => {
          cancel = afterReveal(() => el.setAttribute("data-in", ""));
        },
      });
      return () => {
        trigger.kill();
        cancel();
        el.removeAttribute("data-armed");
        el.removeAttribute("data-in");
      };
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className="oc-list">
      {rows.map((row, i) => (
        <li key={row.title} className="oc-row sheet" style={{ "--d": `${i * 120}ms` } as CSSProperties}>
          <span aria-hidden="true" className="ci-line" />
          <span aria-hidden="true" className="ci-track">
            <span className="ci-shine" />
          </span>
          <h3 className="oc-mask col-span-full md:col-span-3 lg:col-span-4">
            <span className="oc-title">{typeset(row.title)}</span>
          </h3>
          <p className="oc-line col-span-full md:col-span-5 lg:col-span-7 lg:col-start-6">{typeset(row.line)}</p>
        </li>
      ))}
      <li aria-hidden="true" className="oc-row oc-end" style={{ "--d": `${rows.length * 120}ms` } as CSSProperties}>
        <span className="ci-line" />
        <span className="ci-track">
          <span className="ci-shine" />
        </span>
      </li>
    </ul>
  );
}
