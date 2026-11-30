"use client";

import type Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMotionPrefs } from "./MotionPrefsProvider";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Lenis smooth scroll driven by GSAP's ticker, so Lenis and ScrollTrigger
 * share one frame loop. Desktop with a mouse only: phones, touch devices and
 * prefers-reduced-motion keep native scrolling (useLenis() returns null), and
 * never download Lenis at all.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { reducedMotion, desktop } = useMotionPrefs();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    // Phones and touch devices keep native scrolling.
    if (reducedMotion || !desktop) return;

    let instance: Lenis | null = null;
    let cancelled = false;
    const raf = (time: number) => instance?.raf(time * 1000);
    import("lenis").then(({ default: LenisClass }) => {
      if (cancelled) return;
      instance = new LenisClass({ autoRaf: false, lerp: 0.1, smoothWheel: true });
      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    });

    return () => {
      cancelled = true;
      if (!instance) return;
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      setLenis(null);
    };
  }, [reducedMotion, desktop]);

  // Trigger positions go stale when the page's height changes (a web font swapping in, rows
  // filtering out): measure again, once scrolling has stopped.
  useEffect(() => {
    let height = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(([e]) => {
      const next = Math.round(e.contentRect.height);
      if (next === height) return;
      const first = height === 0;
      height = next;
      if (first) return;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(true), 150);
    });
    ro.observe(document.body);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

/** The active Lenis instance, or null (reduced motion / not yet mounted). */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}
