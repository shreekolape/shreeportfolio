"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { appState } from "@/lib/motion";

// Register once, in one place. Import gsap/ScrollTrigger/useGSAP from here.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

/**
 * Runs `cb` once the page has painted and the main thread is free
 * (requestIdleCallback, or a timeout where that doesn't exist), so scroll
 * setup never lengthens hydration. Returns a cancel function.
 */
export function afterPaint(cb: () => void): () => void {
  let idle = 0;
  let timer = 0;
  const frame = requestAnimationFrame(() => {
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(cb, { timeout: 1500 });
    else timer = setTimeout(cb, 50) as unknown as number;
  });
  return () => {
    cancelAnimationFrame(frame);
    if (idle) window.cancelIdleCallback(idle);
    if (timer) clearTimeout(timer);
  };
}

/**
 * Like useGSAP for scroll-in effects, but on the first load the setup waits
 * for `afterPaint`. After a client navigation the page is still under the
 * transition cover, so it runs straight away. Everything made inside is
 * reverted on unmount or when a dependency changes; a function returned from
 * `setup` runs as extra cleanup.
 */
export function useIdleGSAP(
  setup: () => void | (() => void),
  { scope, dependencies = [] }: { scope?: RefObject<Element | null>; dependencies?: DependencyList } = {},
) {
  useEffect(() => {
    let ctx: gsap.Context | undefined;
    const run = () => {
      ctx = gsap.context(setup, scope?.current ?? undefined);
    };
    const cancel = appState.navigated ? (run(), () => {}) : afterPaint(run);
    return () => {
      cancel();
      ctx?.revert();
    };
    // The caller's dependency list decides when the setup runs again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}

export { gsap, ScrollTrigger, useGSAP };
