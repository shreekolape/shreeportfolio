"use client";

import { useEffect, type RefObject } from "react";
import { afterReveal } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * The wordmark glint: sweeps once when the element enters the view (or when
 * `ready` turns true, for something that waits for the preloader), and again
 * whenever the pointer comes over it. Never loops; nothing under reduced motion.
 */
export function useSweep(ref: RefObject<HTMLElement | null>, { ready = true }: { ready?: boolean } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || prefersReducedMotion()) return;
    const sweep = () => {
      el.classList.remove("wordmark-sweep");
      void el.offsetWidth;
      el.classList.add("wordmark-sweep");
    };
    let cancel = () => {};
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        cancel = afterReveal(sweep);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    el.addEventListener("pointerenter", sweep);
    return () => {
      cancel();
      io.disconnect();
      el.removeEventListener("pointerenter", sweep);
    };
  }, [ref, ready]);
}
