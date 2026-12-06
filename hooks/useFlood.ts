"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { LabPalette } from "@/content/lab";
import { prefersReducedMotion } from "@/lib/typography";

/** How long the first palette holds before a second one cross-fades in. */
const HOLD = 1200;

/**
 * The palette flood: `flood(palettes)` covers a section in a demo's palette
 * (and then its second one, if it has two), `flood(null)` clears it.
 */
export function useFlood() {
  const [palettes, flood] = useState<readonly LabPalette[] | null>(null);
  const [second, setSecond] = useState(false);

  useEffect(() => {
    if (!palettes || palettes.length < 2 || prefersReducedMotion()) return;
    const timer = setTimeout(() => setSecond(true), HOLD);
    return () => {
      clearTimeout(timer);
      setSecond(false);
    };
  }, [palettes]);

  const p = palettes?.[second ? 1 : 0] ?? palettes?.[0];
  const style = p
    ? ({ "--flood-bg": p.bg, "--flood-text": p.text, "--flood-accent": p.accent } as CSSProperties)
    : undefined;
  return { flood, style };
}
