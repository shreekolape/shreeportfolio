"use client";

import { useEffect, type RefObject } from "react";

/**
 * Keeps a giant title's ink exactly as wide as its container. The server
 * already sizes it from measured widths (see giantFit), so this only checks,
 * once the fonts have loaded and again on resize (debounced): if the word's
 * rendered advance differs from the measured one by more than 0.5% (a
 * different font build, say), it scales --giant-em to match. Usually it
 * changes nothing, so the title never jumps.
 */
export function useGiantFit(ref: RefObject<HTMLElement | null>, { ink, adv }: { ink: number; adv: number }) {
  useEffect(() => {
    const el = ref.current;
    const word = el?.querySelector<HTMLElement>(".giant-word");
    if (!el || !word) return;
    let cancelled = false;
    let timer = 0;

    const check = () => {
      if (cancelled) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const pad = parseFloat(getComputedStyle(word).paddingRight) || 0;
      const rendered = (word.getBoundingClientRect().width - pad) / size;
      if (!rendered || !size) return;
      const ratio = rendered / adv;
      const next = Math.abs(ratio - 1) > 0.005 ? +(ink * ratio).toFixed(4) : ink;
      if (String(next) !== el.style.getPropertyValue("--giant-em")) el.style.setProperty("--giant-em", String(next));
    };

    document.fonts?.ready.then(check).catch(() => {});
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [ref, ink, adv]);
}
