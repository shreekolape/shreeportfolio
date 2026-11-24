"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { about } from "@/content/about";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** The line in the desktop drawing's 1376 × 300 units (the content width at 1440), then its dashed continuation. */
const LINE =
  "M0 170 C 90 170, 250 100, 356 100 S 600 190, 706 170 S 860 96, 939 110 C 1040 128, 1110 214, 1190 214 A 64 64 0 1 0 1126 150 A 64 64 0 0 0 1190 214";
const TAIL = "M1190 214 C 1262 214, 1310 196, 1376 176";
/** Where each entry's node sits on the line, and the loop's centre. */
const NODES = [
  { x: 9, y: 169.2 },
  { x: 356, y: 100 },
  { x: 706, y: 170 },
  { x: 939, y: 110 },
];
const LOOP = { x: 1190, y: 150 };

/** Scroll distance of the pin, in viewport heights. */
const SCROLL = 1.5;

/** How far along the path (in its own units) it passes closest to a point. */
function lengthAt(path: SVGPathElement, p: { x: number; y: number }): number {
  const total = path.getTotalLength();
  let best = 0;
  let bestD = Infinity;
  for (let s = 0; s <= total; s += 2) {
    const q = path.getPointAtLength(s);
    const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/**
 * Experience: one neon line through the dated points of my education and work.
 * On roomy desktop windows the section pins while it draws, and the drawn
 * length is exactly the scroll progress: each point stays faint until the line
 * reaches it. After "Now" it loops once around what I'm learning, then runs on
 * dashed. Hovering or focusing a point shows its details. Everywhere else (and
 * without JavaScript or motion): a vertical timeline, fully visible.
 */
export function Journey({ heading }: { heading: ReactNode }) {
  const { entries, learning } = about.journey;
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useMediaQuery(
    "(min-width: 64rem) and (min-height: 42rem) and (prefers-reduced-motion: no-preference)",
    false,
  );

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || !pinned) return;
      const q = gsap.utils.selector(root);
      const [line] = q<SVGPathElement>("[data-line]");
      const [tail] = q<SVGPathElement>("[data-tail]");
      const solid = line.getTotalLength();
      const total = solid + tail.getTotalLength();
      // Where along the whole run (0–1) the line reaches each point; the loop's centre, once it has gone round.
      const at = [...NODES.map((n) => lengthAt(line, n)), solid].map((s) => s / total);
      const marks = at.map((_, i) => q<HTMLElement | SVGElement>(`[data-point="${i}"]`));

      const draw = (progress: number) => {
        const length = progress * total;
        line.style.strokeDasharray = `${Math.min(length, solid)} ${total}`;
        // A zero-length dash with round caps would still draw a dot.
        line.style.visibility = length > 0.5 ? "visible" : "hidden";
        const t = Math.min(1, Math.max(0, (length - solid) / (total - solid)));
        tail.style.clipPath = `inset(-50% ${(1 - t) * 100}% -50% 0)`;
        marks.forEach((els, i) => els.forEach((el) => el.toggleAttribute("data-reached", progress >= at[i] && progress > 0)));
      };
      draw(0);
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () => `+=${window.innerHeight * SCROLL}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => draw(self.progress),
        onRefresh: (self) => draw(self.progress),
      });
      return () => {
        trigger.kill();
        line.removeAttribute("style");
        tail.removeAttribute("style");
        marks.flat().forEach((el) => el.removeAttribute("data-reached"));
      };
    },
    { scope: ref, dependencies: [pinned] },
  );

  // The swap changes the page's height: everything below needs new trigger positions.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pinned]);

  return (
    <div ref={ref} className={`journey ${pinned ? "journey-pinned" : "section-y"}`}>
      <div className="wrap">
        {heading}
        <div className="journey-body">
          {pinned && (
            <svg aria-hidden="true" viewBox="0 0 1376 300" className="journey-drawing">
              {[...NODES, LOOP].map((n, i) => (
                <path key={i} data-point={i} d={`M${n.x} ${n.y + 14}V300`} stroke="var(--line-strong)" strokeDasharray="2 5" />
              ))}
              <path data-line="" d={LINE} fill="none" stroke="var(--neon)" strokeWidth="2.5" strokeLinecap="round" />
              <path data-tail="" d={TAIL} fill="none" stroke="var(--neon)" strokeWidth="2.5" strokeDasharray="10 10" />
              {NODES.map((n, i) => (
                <circle key={i} data-point={i} cx={n.x} cy={n.y} r="7" fill="var(--paper)" stroke="var(--neon)" strokeWidth="2.5" />
              ))}
              <circle data-point={NODES.length} cx={LOOP.x} cy={LOOP.y} r="7" fill="var(--neon)" />
            </svg>
          )}
          <ol className="journey-list">
            {entries.map((entry, i) => (
              <li key={entry.title} data-point={i} className="journey-entry" tabIndex={entry.points.length ? 0 : undefined}>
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
            <li data-point={entries.length} className="journey-entry journey-learning">
              <p className="t-mono text-neon">{learning.label}</p>
              <p className="t-small mt-2">{learning.text}</p>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
