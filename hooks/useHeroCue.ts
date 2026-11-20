"use client";

import { useEffect, useState } from "react";
import { appState } from "@/lib/motion";
import { PRELOADER_DONE_EVENT } from "@/lib/preloader";
import { prefersReducedMotion } from "@/lib/typography";
import { TRANSITION_REVEAL_EVENT } from "@/providers/TransitionProvider";

export type HeroCue = {
  /** The hero may start its entrance now. */
  ready: boolean;
  /** Something (preloader or page curtain) covered the screen until this moment. */
  covered: boolean;
  reduced: boolean;
};

/**
 * When the hero's entrance should start: as the preloader exits on a first
 * visit, as the curtain lifts after a client navigation, or straight away on
 * a repeat-visit reload (nothing covers the screen, so `covered` is false and
 * effects that would hide content must not run).
 */
export function useHeroCue(): HeroCue {
  const [cue, setCue] = useState<HeroCue>({ ready: false, covered: false, reduced: false });

  useEffect(() => {
    // Read the situation now; report it from a callback.
    const reduced = prefersReducedMotion();
    const firstLoad = !appState.navigated;
    const preloaderShowing = firstLoad && !document.documentElement.hasAttribute("data-preloaded");
    if (reduced || (firstLoad && !preloaderShowing)) {
      const id = requestAnimationFrame(() => setCue({ ready: true, covered: false, reduced }));
      return () => cancelAnimationFrame(id);
    }
    const event = preloaderShowing ? PRELOADER_DONE_EVENT : TRANSITION_REVEAL_EVENT;
    const go = () => setCue({ ready: true, covered: true, reduced: false });
    window.addEventListener(event, go, { once: true });
    return () => window.removeEventListener(event, go);
  }, []);

  return cue;
}
