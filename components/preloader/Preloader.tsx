"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { PRELOADED_KEY, PRELOADER_DONE_EVENT, PRELOADER_QUERY } from "@/lib/preloader";
import { slabProgress } from "@/lib/slabStore";
import { readStorage, writeStorage } from "@/lib/storage";
import { useLenis } from "@/providers/SmoothScrollProvider";

/** The count never finishes sooner than this, and never takes longer than this (seconds). */
const MIN_SECONDS = 0.8;
const MAX_SECONDS = 2.2;
/** From here on the count heads for 100 whatever is still loading, so it lands by MAX_SECONDS. */
const WRAP_UP_SECONDS = 1.8;

const noopSubscribe = () => () => {};
const skipped = () => readStorage(PRELOADED_KEY, "session") === "1" || !window.matchMedia(PRELOADER_QUERY).matches;

/** Resolves once the hero's first Slab screen (the page's LCP image) is decoded, or at once if this page has none. */
function heroImageReady(): Promise<void> {
  const img = document.querySelector<HTMLImageElement>(".cslab-image");
  if (!img) return Promise.resolve();
  const decode = () => img.decode().catch(() => {});
  if (img.complete) return decode();
  return new Promise((resolve) => {
    const done = () => decode().then(resolve);
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => resolve(), { once: true });
  });
}

/**
 * Desktop only (a mouse, 1024px and up, motion allowed), first visit per
 * session: a paper screen with a big mono count, 000 → 100, that follows
 * real readiness (fonts, the hero's first Slab image decoded, the 3D Slab's
 * first frame), eased, within 0.8–2.2 s. At 100 a blade cuts across the
 * middle and the two halves part, up and down, as the hero starts its
 * entrance. The page is rendered underneath the whole time. Phones, touch
 * and reduced motion never get it; repeat visits are hidden before paint by
 * the <head> script (data-preloaded).
 */
export function Preloader() {
  const skip = useSyncExternalStore(noopSubscribe, skipped, () => false);
  const [finished, setFinished] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();
  const showing = !skip && !finished;

  // React's dev remount can clear <html> attributes set by the head script; re-apply.
  useLayoutEffect(() => {
    if (skip) document.documentElement.setAttribute("data-preloaded", "");
  }, [skip]);

  // Hold scrolling while the preloader is up.
  useEffect(() => {
    if (!lenis) return;
    if (showing) lenis.stop();
    else lenis.start();
  }, [lenis, showing]);

  useEffect(() => {
    if (!showing) return;
    const root = rootRef.current;
    const counter = counterRef.current;
    if (!root || !counter) return;

    const html = document.documentElement;
    html.classList.add("is-preloading");
    window.scrollTo(0, 0);

    let fonts = 0;
    let image = 0;
    document.fonts?.ready.then(() => (fonts = 1)).catch(() => (fonts = 1));
    heroImageReady().then(() => (image = 1));

    const began = performance.now();
    const seconds = () => (performance.now() - began) / 1000;
    let shown = 0;
    let last = began;
    let exiting = false;
    let exitTl: gsap.core.Timeline | null = null;

    const done = () => {
      html.classList.remove("is-preloading");
      setFinished(true);
    };
    const exit = () => {
      writeStorage(PRELOADED_KEY, "1", "session");
      exitTl = gsap
        .timeline({ onComplete: done })
        .to(root.querySelector(".pl-cut"), { scaleX: 1, duration: 0.35, ease: "power2.inOut" })
        // The halves part on the blade ease (a CSS transition, see .preloader[data-split]),
        // and the hero's entrance starts with them.
        .add(() => {
          root.setAttribute("data-split", "");
          window.dispatchEvent(new Event(PRELOADER_DONE_EVENT));
        })
        .to({}, { duration: 0.62 });
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = seconds();
      let target = 0.35 * fonts + 0.35 * image + 0.3 * slabProgress();
      if (t >= WRAP_UP_SECONDS) target = 1;
      // Never ahead of the minimum pace, so even an instant load counts for MIN_SECONDS.
      const goal = Math.min(target, t / MIN_SECONDS);
      shown += (goal - shown) * (1 - Math.exp(-dt * 9));
      if ((goal >= 1 && shown > 0.995) || t >= MAX_SECONDS) shown = 1;
      counter.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (shown === 1 && !exiting) {
        exiting = true;
        exit();
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      exitTl?.kill();
      html.classList.remove("is-preloading");
    };
  }, [showing]);

  if (!showing) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="preloader">
      <div className="pl-top pl-half" />
      <div className="pl-bottom pl-half">
        <div className="pl-count wrap">
          <p className="t-mono pl-label">{site.preloader.label}</p>
          <p className="pl-number">
            <span ref={counterRef}>000</span>
          </p>
        </div>
      </div>
      <span className="pl-cut" />
    </div>
  );
}
