"use client";

import { useRef } from "react";
import { gsap, useIdleGSAP } from "@/lib/gsap";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { prefersReducedMotion } from "@/lib/typography";

const DESKTOP = "(min-width: 64rem)";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * How I work as a blade rail: the steps sit on one hairline (across on
 * desktop, down the left below 1024 px). Scrubbed by the scroll, a 2px chrome
 * line draws along it with a bright head at its tip; as it passes each +
 * node, a vermilion square fills behind the node and that step comes up to
 * full strength. Scrolling back reverses it. Without JavaScript, or with
 * reduced motion, the line is drawn and every node filled.
 */
export function HowRail({ steps, stepLabel }: { steps: ReadonlyArray<{ title: string; body: string }>; stepLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery(DESKTOP, true);

  useIdleGSAP(
    () => {
      const rail = ref.current;
      if (!rail || prefersReducedMotion()) return;
      const track = rail.querySelector<HTMLElement>(".rail-track")!;
      const fill = rail.querySelector<HTMLElement>(".rail-fill")!;
      const head = rail.querySelector<HTMLElement>(".rail-head")!;
      const items = [...rail.querySelectorAll<HTMLElement>(".rail-step")];
      const nodes = items.map((item) => item.querySelector<HTMLElement>(".rail-node")!);

      // Where each node sits along the track, as a share of its length.
      let at: number[] = [];
      const measure = () => {
        const t = track.getBoundingClientRect();
        at = nodes.map((node) => {
          const n = node.getBoundingClientRect();
          return desktop ? (n.left + n.width / 2 - t.left) / t.width : (n.top + n.height / 2 - t.top) / t.height;
        });
      };
      const paint = (p: number) => {
        items.forEach((item, i) => item.toggleAttribute("data-reached", p > 0 && p >= at[i] - 0.002));
        rail.toggleAttribute("data-moving", p > 0.001 && p < 0.999);
      };

      rail.setAttribute("data-armed", "");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: rail,
          start: "top 70%",
          end: "bottom 60%",
          scrub: 0.4,
          invalidateOnRefresh: true,
          onRefresh: measure,
        },
        onUpdate: () => paint(tl.progress()),
      });
      if (desktop) {
        tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1 }, 0).fromTo(head, { x: 0 }, { x: () => track.offsetWidth }, 0);
      } else {
        tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1 }, 0).fromTo(head, { y: 0 }, { y: () => track.offsetHeight }, 0);
      }
      measure();
      paint(tl.progress());

      return () => {
        rail.removeAttribute("data-armed");
        rail.removeAttribute("data-moving");
        items.forEach((item) => item.removeAttribute("data-reached"));
      };
    },
    { scope: ref, dependencies: [desktop] },
  );

  return (
    <div ref={ref} className="rail">
      <div aria-hidden="true" className="rail-track">
        <span className="rail-fill" />
        <span className="rail-head" />
      </div>
      <ol className="rail-steps">
        {steps.map((step, i) => (
          <li key={step.title} className="rail-step">
            <span aria-hidden="true" className="rail-node">
              <span className="rail-sq" />
              <span className="rail-plus">+</span>
            </span>
            <p className="t-mono rail-label">
              {stepLabel} {pad(i + 1)} / {pad(steps.length)}
            </p>
            <h3 className="rail-title">{step.title}</h3>
            <p className="rail-text">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
