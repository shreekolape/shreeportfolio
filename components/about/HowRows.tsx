"use client";

import { useRef } from "react";
import { ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { afterReveal } from "@/lib/motion";

/**
 * How I work as four editorial rows. As each row enters, its hairline draws
 * from the left and its outlined numeral fills. Without JavaScript or motion
 * they are simply drawn and filled.
 */
export function HowRows({ steps }: { steps: ReadonlyArray<{ title: string; body: string }> }) {
  const ref = useRef<HTMLOListElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      el.setAttribute("data-armed", "");
      const rows = [...el.children] as HTMLElement[];
      const triggers = rows.map((row) =>
        ScrollTrigger.create({ trigger: row, start: "top 80%", once: true, onEnter: () => afterReveal(() => row.setAttribute("data-in", "")) }),
      );
      return () => {
        triggers.forEach((t) => t.kill());
        el.removeAttribute("data-armed");
        rows.forEach((row) => row.removeAttribute("data-in"));
      };
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className="mt-20">
      {steps.map((step, i) => (
        <li key={step.title} className="how-row">
          <span aria-hidden="true" className="how-line" />
          <div className="how-text sheet items-baseline gap-y-4">
            <p aria-hidden="true" className="how-number col-span-full md:col-span-2">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="t-h3 col-span-full font-medium md:col-span-6 lg:col-span-5">{step.title}</h3>
            <p className="col-span-full text-muted md:col-span-6 md:col-start-3 lg:col-span-5 lg:col-start-8">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
