"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useLenis } from "@/providers/SmoothScrollProvider";

/**
 * Links each numbered callout on the hero drawing with its challenge below:
 * hovering or focusing either highlights both, and clicking a callout scrolls
 * to its challenge. Callouts are plain anchors, so they work without this.
 */
export function CalloutSync({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const set = (n: string | null) => {
      root.querySelectorAll<HTMLElement>("[data-callout]").forEach((el) => el.toggleAttribute("data-hot", n !== null && el.dataset.callout === n));
    };
    const over = (e: Event) => set((e.target as Element).closest<HTMLElement>("[data-callout]")?.dataset.callout ?? null);
    const clear = () => set(null);
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-callout]");
      const target = link && root.querySelector<HTMLElement>(link.hash);
      if (!target || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -120 });
      else target.scrollIntoView();
      target.focus({ preventScroll: true });
    };
    root.addEventListener("pointerover", over);
    root.addEventListener("focusin", over);
    root.addEventListener("pointerleave", clear);
    root.addEventListener("focusout", clear);
    root.addEventListener("click", click);
    return () => {
      root.removeEventListener("pointerover", over);
      root.removeEventListener("focusin", over);
      root.removeEventListener("pointerleave", clear);
      root.removeEventListener("focusout", clear);
      root.removeEventListener("click", click);
    };
  }, [lenis]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
