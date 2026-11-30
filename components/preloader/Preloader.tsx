"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { PRELOADED_KEY, PRELOADER_DONE_EVENT, PRELOADER_QUERY } from "@/lib/preloader";
import { slabProgress } from "@/lib/slabStore";
import { readStorage, writeStorage } from "@/lib/storage";
import { typeset } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { Star } from "@/components/blade/Star";

/** The whole thing stays within about 1.2 s: a short count, then the panel lifts. */
const COUNT_DEADLINE_SECONDS = 0.8;
const MIN_COUNT_SECONDS = 0.45;

const noopSubscribe = () => () => {};
const skipped = () => readStorage(PRELOADED_KEY, "session") === "1" || !window.matchMedia(PRELOADER_QUERY).matches;

/**
 * Desktop only, first visit per session: an ink sheet with the turning star
 * and a count tied to fonts, page load and the Slab, then it lifts away with
 * a blade edge along its bottom. Phones never get it. Repeat visits are
 * hidden before paint by the <head> script (data-preloaded).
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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    html.classList.add("is-preloading");
    window.scrollTo(0, 0);

    let fonts = 0;
    let page = document.readyState === "complete" ? 1 : 0;
    document.fonts?.ready.then(() => (fonts = 1)).catch(() => (fonts = 1));
    const onLoad = () => (page = 1);
    window.addEventListener("load", onLoad);

    const began = performance.now();
    const seconds = () => (performance.now() - began) / 1000;
    let shown = 0;
    let exiting = false;
    let exitTween: gsap.core.Timeline | gsap.core.Tween | null = null;
    const star = root.querySelector(".preloader-star");
    const spin = reduced ? null : gsap.to(star, { rotate: 180, duration: 1.1, ease: "power2.inOut" });

    const announce = () => window.dispatchEvent(new Event(PRELOADER_DONE_EVENT));
    const done = () => {
      html.classList.remove("is-preloading");
      setFinished(true);
    };
    const exit = () => {
      writeStorage(PRELOADED_KEY, "1", "session");
      if (reduced) {
        exitTween = gsap.to(root, { opacity: 0, duration: 0.2, onComplete: () => (announce(), done()) });
        return;
      }
      exitTween = gsap
        .timeline({ onComplete: done })
        .add(announce, 0.05)
        .to(root, { yPercent: -100, duration: 0.42, ease: "power3.inOut" }, 0);
    };

    const tick = () => {
      let target = 0.35 * fonts + 0.35 * page + 0.3 * slabProgress();
      if (seconds() > COUNT_DEADLINE_SECONDS) target = 1;
      const goal = reduced ? target : Math.min(target, seconds() / MIN_COUNT_SECONDS);
      shown = reduced ? goal : shown + (goal - shown) * 0.4;
      if (goal >= 1 && shown > 0.97) shown = 1;
      counter.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (shown === 1 && !exiting) {
        exiting = true;
        exit();
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("load", onLoad);
      exitTween?.kill();
      spin?.kill();
      html.classList.remove("is-preloading");
    };
  }, [showing]);

  if (!showing) return null;

  return (
    <div ref={rootRef} aria-hidden="true" data-band="ink" className="preloader fixed inset-0 z-[120] grid place-items-center">
      <div className="grid justify-items-center gap-6">
        <Star className="preloader-star h-14 w-14" />
        <p className="t-mono tabular-nums text-muted">
          <span ref={counterRef}>000</span>
        </p>
        <p className="t-mono normal-case text-muted">{typeset(site.preloader.line)}</p>
      </div>
      <span className="preloader-edge" />
    </div>
  );
}
