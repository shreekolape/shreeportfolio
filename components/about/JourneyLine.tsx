"use client";

import { useRef } from "react";
import { about } from "@/content/about";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

/** The line in the desktop drawing's 1376 × 300 units (the content width at 1440). */
const LINE =
  "M0 170 C 90 170, 250 100, 356 100 S 600 190, 706 170 S 860 96, 939 110 C 1040 128, 1110 214, 1190 214 A 64 64 0 1 0 1126 150 A 64 64 0 0 0 1190 214";
const TAIL = "M1190 214 C 1262 214, 1310 196, 1376 176 C 1520 134, 1700 120, 1900 120";
/** Where each entry's node sits on the line, and the loop's centre. */
const NODES = [
  { x: 6, y: 169.6 },
  { x: 356, y: 100 },
  { x: 706, y: 170 },
  { x: 939, y: 110 },
];
const LOOP = { x: 1190, y: 150 };

/**
 * One neon line through the dated points of my education and work, drawn as
 * you scroll. After "Now" it loops once around what I'm learning, then runs
 * off the sheet dashed, because it's still being drawn. Hovering or focusing
 * an entry shows its details. Small screens: the line runs down the side.
 */
export function JourneyLine() {
  const { entries, learning } = about.journey;
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const line = q<SVGPathElement>("[data-line-path]");
      gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top 78%", end: "top 24%", scrub: 0.4 },
      });
      tl.to(line, { strokeDashoffset: 0, duration: 10 }, 0);
      q<SVGCircleElement>("[data-node]").forEach((node, i) => {
        tl.fromTo(node, { attr: { r: 0 } }, { attr: { r: 7 }, duration: 0.5 }, [0, 2.1, 4.3, 5.7, 8.4][i]);
      });
      tl.fromTo(q("[data-tail]"), { clipPath: "inset(-50% 100% -50% 0%)" }, { clipPath: "inset(-50% 0% -50% 0%)", duration: 2 }, 9.6);
      tl.fromTo(q("[data-rail]"), { scaleY: 0 }, { scaleY: 1, duration: 10, transformOrigin: "top" }, 0);
      return () => ScrollTrigger.refresh();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="journey mt-16">
      <svg aria-hidden="true" viewBox="0 0 1376 300" className="journey-drawing">
        {[...NODES, LOOP].map((n, i) => (
          <path key={i} d={`M${n.x} ${n.y + 14}V300`} stroke="var(--line-strong)" strokeDasharray="2 5" />
        ))}
        <path data-line-path="" d={LINE} pathLength={1} fill="none" stroke="var(--neon)" strokeWidth="2.5" strokeLinecap="round" />
        <path data-tail="" d={TAIL} fill="none" stroke="var(--neon)" strokeWidth="2.5" strokeDasharray="10 10" />
        {NODES.map((n, i) => (
          <circle key={i} data-node="" cx={n.x} cy={n.y} r="7" fill="var(--paper)" stroke="var(--neon)" strokeWidth="2.5" className="journey-node" />
        ))}
        <circle data-node="" cx={LOOP.x} cy={LOOP.y} r="7" fill="var(--neon)" />
      </svg>
      <span aria-hidden="true" data-rail="" className="journey-rail" />
      <ol className="journey-list">
        {entries.map((entry) => (
          <li key={entry.title} className="journey-entry" tabIndex={entry.points.length ? 0 : undefined}>
            <p className="t-mono text-neon">{entry.date}</p>
            <h3 className="t-h3 mt-2 font-display font-bold">{entry.title}</h3>
            <p className="t-small mt-1 text-muted">{entry.detail}</p>
            {entry.points.length > 0 && (
              <ul className="journey-points">
                {entry.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
        <li className="journey-entry journey-learning">
          <p className="t-mono text-neon">{learning.label}</p>
          <p className="t-small mt-2">{learning.text}</p>
        </li>
      </ol>
    </div>
  );
}
