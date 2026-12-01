"use client";

import { useRef, type RefObject } from "react";
import { gsap, ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { afterReveal } from "@/lib/motion";
import { prefersReducedMotion, typeset } from "@/lib/typography";

/** Space left between the note and its arrow, and between the arrowhead and the target. */
const FROM_GAP = 8;
const TO_GAP = 10;
const HEAD = 9;

type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** The point on `box` nearest to `p`, kept a little away from its corners. */
function nearest(box: Box, p: Point): Point {
  const inset = (a: number, b: number) => Math.min(18, (b - a) / 4);
  const ix = inset(box.left, box.right);
  const iy = inset(box.top, box.bottom);
  return { x: clamp(p.x, box.left + ix, box.right - ix), y: clamp(p.y, box.top + iy, box.bottom - iy) };
}

/** Moves a point on (or inside) `box` out to its nearest edge, plus `gap`. */
function toEdge(box: Box, p: Point, towards: Point, gap: number): Point {
  const beside = towards.x < box.left || towards.x > box.right;
  const above = towards.y < box.top || towards.y > box.bottom;
  // Leave through the side that faces the other end.
  const dx = towards.x < box.left ? box.left - towards.x : towards.x - box.right;
  const dy = towards.y < box.top ? box.top - towards.y : towards.y - box.bottom;
  if (beside && (!above || dx >= dy)) return { x: towards.x < box.left ? box.left - gap : box.right + gap, y: p.y };
  return { x: p.x, y: towards.y < box.top ? box.top - gap : box.bottom + gap };
}

/** A loose hand-drawn curve from the note to its target's nearest edge, with a two-stroke head. */
function drawArrow(note: Box, target: Box): { shaft: string; head: string } {
  const noteMid = { x: (note.left + note.right) / 2, y: (note.top + note.bottom) / 2 };
  const end = toEdge(target, nearest(target, noteMid), noteMid, TO_GAP);
  const start = toEdge(note, nearest(note, end), end, FROM_GAP);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const bow = Math.min(length * 0.22, 26);
  const c = { x: (start.x + end.x) / 2 + (dy / length) * bow, y: (start.y + end.y) / 2 - (dx / length) * bow };
  const angle = Math.atan2(end.y - c.y, end.x - c.x);
  const wing = (turn: number) => `${(end.x - Math.cos(angle + turn) * HEAD).toFixed(1)} ${(end.y - Math.sin(angle + turn) * HEAD).toFixed(1)}`;
  const at = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return { shaft: `M${at(start)} Q${at(c)} ${at(end)}`, head: `M${wing(0.5)} L${at(end)} L${wing(-0.5)}` };
}

/**
 * A markup note (serif italic, like a reviewer's aside) whose arrow
 * always ends at its target's nearest edge: start, end and curve are measured
 * from the two boxes, and measured again whenever either changes size. The
 * arrow draws itself once as it enters; it is decorative (the text is the
 * note), and appears drawn under reduced motion.
 */
export function MarkupNote({
  note,
  targetRef,
  className = "",
}: {
  note: { text: string };
  targetRef: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useIdleGSAP(
    () => {
      const root = ref.current;
      const text = textRef.current;
      const target = targetRef.current;
      const paths = svgRef.current?.querySelectorAll<SVGPathElement>("path");
      if (!root || !text || !target || !paths) return;
      const [shaft, head] = paths;

      const measure = () => {
        const o = root.getBoundingClientRect();
        const rel = (r: DOMRect): Box => ({ left: r.left - o.left, top: r.top - o.top, right: r.right - o.left, bottom: r.bottom - o.top });
        const d = drawArrow(rel(text.getBoundingClientRect()), rel(target.getBoundingClientRect()));
        shaft.setAttribute("d", d.shaft);
        head.setAttribute("d", d.head);
      };
      measure();
      document.fonts?.ready.then(measure);
      const ro = new ResizeObserver(measure);
      ro.observe(text);
      ro.observe(target);
      window.addEventListener("resize", measure);

      let trigger: ScrollTrigger | undefined;
      if (!prefersReducedMotion()) {
        gsap.set([shaft, head], { strokeDasharray: 1, strokeDashoffset: 1 });
        const tl = gsap
          .timeline({ paused: true })
          .to(shaft, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" })
          .to(head, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out" }, "-=0.05");
        trigger = ScrollTrigger.create({
          trigger: root,
          start: "top 88%",
          once: true,
          onEnter: () =>
            afterReveal(() => {
              measure();
              tl.play();
            }),
        });
      }
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", measure);
        trigger?.kill();
        gsap.set([shaft, head], { clearProps: "strokeDasharray,strokeDashoffset" });
      };
    },
    { scope: ref, dependencies: [note.text] },
  );

  return (
    <span ref={ref} className={`markup ${className}`}>
      <span ref={textRef} className="markup-note">
        {typeset(note.text)}
      </span>
      <svg ref={svgRef} aria-hidden="true" width="1" height="1" className="markup-arrow">
        <path pathLength={1} />
        <path pathLength={1} />
      </svg>
    </span>
  );
}
