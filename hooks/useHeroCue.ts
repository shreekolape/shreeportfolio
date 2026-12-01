"use client";

import { useEffect, useState } from "react";
import { afterReveal, appState } from "@/lib/motion";
import { PRELOADER_DONE_EVENT } from "@/lib/preloader";
import { prefersReducedMotion } from "@/lib/typography";

export type HeroCue = {
  /** The hero may start its entrance now. */
  ready: boolean;
  /** Something (preloader or page curtain) covered the screen until this moment. */
  covered: boolean;
  reduced: boolean;
};

/**
 * When the hero's entrance should start: as the preloader exits on a first
 * visit, as the panel lifts after a client navigation, or straight away on
 * a repeat-visit reload or back/forward (nothing covers the screen, so `covered` is false and
 * effects that would hide content must not run).
 */
export function useHeroCue(): HeroCue {
  const [cue, setCue] = useState<HeroCue>({ ready: false, covered: false, reduced: false });

  useEffect(() => {
    // Read the situation now; report it from a callback.
    const reduced = prefersReducedMotion();
    const firstLoad = !appState.navigated;
    const preloaderShowing = firstLoad && !document.documentElement.hasAttribute("data-preloaded");
    // Nothing covers the screen: a reload, back/forward, or reduced motion.
    if (reduced || (firstLoad && !preloaderShowing) || (!firstLoad && !appState.covered)) {
      const id = requestAnimationFrame(() => setCue({ ready: true, covered: false, reduced }));
      return () => cancelAnimationFrame(id);
    }
    const go = () => setCue({ ready: true, covered: true, reduced: false });
    if (!preloaderShowing) return afterReveal(go);
    window.addEventListener(PRELOADER_DONE_EVENT, go, { once: true });
    return () => window.removeEventListener(PRELOADER_DONE_EVENT, go);
  }, []);

  return cue;
}
