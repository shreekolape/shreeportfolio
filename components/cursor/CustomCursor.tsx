"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { isExternalHref } from "@/lib/links";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

/**
 * Drafting crosshair: two short hairlines and a small centre ring, in ink;
 * over an ink band it turns to paper. Context labels come from `data-cursor`
 * on any ancestor (external links default to "Open ↗"); the ring then grows
 * into a small pill holding the label. Mouse on a desktop-width screen only:
 * hidden on touch, on phones and under reduced motion, where the native cursor stays.
 */
export function CustomCursor() {
  const { desktop, reducedMotion } = useMotionPrefs();
  const enabled = desktop && !reducedMotion;
  const rootRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const cross = crossRef.current;
    const ring = ringRef.current;
    if (!enabled || !root || !cross || !ring) return;

    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    const crossX = gsap.quickTo(cross, "x", { duration: 0.06, ease: "power3.out" });
    const crossY = gsap.quickTo(cross, "y", { duration: 0.06, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3.out" });

    let visible = false;
    const show = (on: boolean) => {
      if (visible === on) return;
      visible = on;
      gsap.to([cross, ring], { autoAlpha: on ? 1 : 0, duration: 0.2 });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      // Jump straight to the pointer on first appearance instead of flying in from 0,0.
      if (!visible) gsap.set([cross, ring], { x: e.clientX, y: e.clientY });
      crossX(e.clientX);
      crossY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      show(true);
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest<HTMLElement>("a, button, [role='button'], label, select, input, textarea");
      let next = labelled?.dataset.cursor ?? null;
      if (!next && interactive instanceof HTMLAnchorElement) {
        const href = interactive.getAttribute("href") ?? "";
        if (interactive.target === "_blank" || isExternalHref(href)) next = site.cursor.open;
      }
      root.toggleAttribute("data-on-ink", Boolean(target?.closest('[data-band="ink"], [data-page-theme="ink"]')));
      setLabel(next || null);
      setHovering(Boolean(interactive));
    };

    const onLeaveWindow = () => show(false);
    const onDown = () => gsap.to(ring, { scale: 0.85, duration: 0.15 });
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.25 });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    html.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      html.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      html.removeEventListener("pointerleave", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="site-cursor pointer-events-none fixed inset-0 z-[100]">
      {/* Crosshair: hairlines fade out toward their ends and leave a gap for the ring. */}
      <div ref={crossRef} className="invisible absolute left-0 top-0 opacity-0">
        <div className={`transition-opacity duration-200 ${label ? "opacity-0" : "opacity-100"}`}>
          <span className="cursor-hair absolute -left-[72px] top-0 h-px w-[144px]" />
          <span className="cursor-hair cursor-hair-v absolute -top-[72px] left-0 h-[144px] w-px" />
        </div>
      </div>

      <div ref={ringRef} className="invisible absolute left-0 top-0 opacity-0">
        <div
          className={[
            "cursor-ring flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,padding,background-color,border-color] duration-300 ease-[var(--ease-out)]",
            label ? "cursor-pill h-[22px] px-2" : hovering ? "h-4 w-4" : "h-2 w-2",
          ].join(" ")}
        >
          {label && <span className="cursor-text whitespace-nowrap">{label}</span>}
        </div>
      </div>
    </div>
  );
}
