"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

/** How I work as a flow diagram: four boxes on the columns, joined by drafting arrows that draw in on scroll. */
export function MethodDiagram({ steps }: { steps: ReadonlyArray<{ title: string; body: string }> }) {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      el.querySelectorAll<SVGElement>("[data-arrow]").forEach((arrow, i) => {
        gsap.from(arrow.querySelectorAll("path"), {
          strokeDashoffset: 1,
          duration: 0.5,
          delay: 0.15 + i * 0.18,
          ease: "power2.inOut",
          stagger: 0.25,
          scrollTrigger: { trigger: el, start: "top 70%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className="sheet mt-16 gap-y-10">
      {steps.map((step, i) => (
        <Fragment key={step.title}>
          <li className="method-step col-span-full md:col-span-4 lg:col-span-3">
            <p className="t-mono text-neon">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="t-h3 mt-6 font-display font-bold">{step.title}</h3>
            <p className="t-small mt-3 text-muted">{step.body}</p>
            {i < steps.length - 1 && (
              <svg aria-hidden="true" data-arrow="" viewBox="0 0 24 12" className="method-arrow">
                <path d="M0 6H22" pathLength={1} />
                <path d="M16 1.5L22.5 6L16 10.5" pathLength={1} />
              </svg>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}
