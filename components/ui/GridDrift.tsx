"use client";

import { useEffect } from "react";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

const MAX_SHIFT = 2; // px
const EASE = 0.08;

/**
 * Drifts the fixed blueprint grid (body::before) up to 2px against the
 * cursor for a hint of depth. Fine pointers only; off under reduced motion.
 */
export function GridDrift() {
  const { finePointer, reducedMotion } = useMotionPrefs();

  useEffect(() => {
    if (!finePointer || reducedMotion) return;
    const root = document.documentElement;
    let goalX = 0;
    let goalY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    const step = () => {
      x += (goalX - x) * EASE;
      y += (goalY - y) * EASE;
      root.style.setProperty("--grid-x", `${x.toFixed(2)}px`);
      root.style.setProperty("--grid-y", `${y.toFixed(2)}px`);
      raf = Math.abs(goalX - x) > 0.01 || Math.abs(goalY - y) > 0.01 ? requestAnimationFrame(step) : 0;
    };

    const onMove = (e: PointerEvent) => {
      goalX = -(e.clientX / window.innerWidth - 0.5) * 2 * MAX_SHIFT;
      goalY = -(e.clientY / window.innerHeight - 0.5) * 2 * MAX_SHIFT;
      if (!raf) raf = requestAnimationFrame(step);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      root.style.removeProperty("--grid-x");
      root.style.removeProperty("--grid-y");
    };
  }, [finePointer, reducedMotion]);

  return null;
}
