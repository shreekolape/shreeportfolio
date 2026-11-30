"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMotionPrefs } from "./MotionPrefsProvider";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Lenis smooth scroll driven by GSAP's ticker, so Lenis and ScrollTrigger
 * share one frame loop. Desktop with a mouse only: touch devices and
 * prefers-reduced-motion keep native scrolling (useLenis() returns null).
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { reducedMotion, finePointer } = useMotionPrefs();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    // Touch devices keep native scrolling.
    if (reducedMotion || !finePointer) return;

    const instance = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
    instance.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Lenis needs the DOM, so it can only be created after mount.
    setLenis(instance);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      setLenis(null);
    };
  }, [reducedMotion, finePointer]);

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
