"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/typography";
import { Star } from "./Star";

/**
 * The top edge of an ink band: a 2px chrome line. As it enters the view a
 * white highlight runs along it once, carrying the star, which turns half a
 * turn and fades. Once per page load; still under reduced motion.
 */
export function BladeEdge({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-run", "");
        io.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className={`blade-edge ${className}`}>
      <Star className="blade-star" />
    </div>
  );
}
