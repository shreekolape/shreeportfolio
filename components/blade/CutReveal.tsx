"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { afterReveal, appState } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * An image that is cut open: a straight wipe from the left (clip-path, 1 s)
 * with a slight 1.04 → 1 scale, and a thin chrome line riding the edge. Once
 * only. Only images that start below the fold (or arrive behind the page
 * transition) are hidden first, so nothing already on screen ever flashes
 * away; without JavaScript or under reduced motion the image is simply there.
 * Change `cue` to cut the same frame open again (a new image inside it).
 */
export function CutReveal({
  children,
  className = "",
  fast,
  cue,
}: {
  children: ReactNode;
  className?: string;
  /** 0.6 s instead of 1 s (the service preview). */
  fast?: boolean;
  cue?: string | number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const again = !first.current;
    first.current = false;
    if (again) {
      // A new image in the same frame: cut it open straight away.
      el.removeAttribute("data-in");
      el.setAttribute("data-armed", "");
      void el.offsetWidth;
      el.setAttribute("data-in", "");
      return;
    }
    if (!appState.navigated && el.getBoundingClientRect().top < window.innerHeight) return;
    if (appState.sharedHero === window.location.pathname && el.closest("[data-shared-hero]")) return;
    el.setAttribute("data-armed", "");
    let cancel = () => {};
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        // Behind the transition panel, wait: the cut plays as the panel lifts.
        cancel = afterReveal(() => el.setAttribute("data-in", ""));
        io.disconnect();
      },
      { threshold: 0, rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      cancel();
      io.disconnect();
    };
  }, [cue]);

  return (
    <div ref={ref} className={`cut ${fast ? "cut-fast" : ""} ${className}`}>
      {children}
    </div>
  );
}
