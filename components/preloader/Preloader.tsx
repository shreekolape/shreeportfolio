"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { duration } from "@/lib/motion";
import { PRELOADED_KEY, PRELOADER_DONE_EVENT } from "@/lib/preloader";
import { slabProgress } from "@/lib/slabStore";
import { readStorage, writeStorage } from "@/lib/storage";
import { formatPuneDateTime, puneDateTimeScript } from "@/lib/time";
import { typeset } from "@/lib/typography";
import { usePuneClock } from "@/hooks/usePuneClock";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { InlineScript } from "@/components/ui/InlineScript";

const TIME_ID = "preloader-time";
/*
 * The whole sequence stays under about 2.8s: greeting (3 × 0.35s), count
 * (at least 0.5s, however long loading takes), shutters. Once COUNT_DEADLINE
 * passes, the count completes whether or not everything has loaded: the page
 * is readable without the Slab, which plays its own entrance when it's ready.
 */
const GREETING_SECONDS = 0.35;
/** Wait at most this long for Kalam before greeting in the fallback face. */
const GREETING_FONT_WAIT_MS = 200;
const MIN_COUNT_SECONDS = 0.5;
const COUNT_DEADLINE_SECONDS = 1.9;

const noopSubscribe = () => () => {};
const wasPreloaded = () => readStorage(PRELOADED_KEY, "session") === "1";

/**
 * First visit per session: a handwritten greeting (Hello, नमस्ते, नमस्कार),
 * then the live Pune date/time and a 0–100 counter tied to fonts, page load
 * and the hero's 3D slab, then the sheet's columns slide apart like shutters
 * (alternating up and down) as the hero name assembles. Reduced motion skips
 * the greeting and simply fades. Repeat visits are hidden before paint by the
 * <head> script (data-preloaded).
 */
export function Preloader() {
  const skip = useSyncExternalStore(noopSubscribe, wasPreloaded, () => false);
  const [finished, setFinished] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const time = usePuneClock(formatPuneDateTime);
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
    const seconds = (since: number) => (performance.now() - since) / 1000;
    let countFrom = began;
    let counting = reduced;
    let shown = 0;
    let exiting = false;
    let exitTween: gsap.core.Timeline | gsap.core.Tween | null = null;
    let greeting: gsap.core.Timeline | null = null;
    let fontWait: ReturnType<typeof setTimeout> | undefined;

    if (!reduced) {
      const greetings = [...root.querySelectorAll<HTMLElement>("[data-pl-greeting]")];
      const fade = 0.14;
      greeting = gsap.timeline({ paused: true });
      greetings.forEach((g, i) => {
        greeting!.to(g, { opacity: 1, duration: fade, ease: "power1.out" }, i * GREETING_SECONDS);
        // Crossfade: each greeting leaves as the next arrives; the last one simply fades.
        greeting!.to(g, { opacity: 0, duration: fade, ease: "power1.in" }, (i + 1) * GREETING_SECONDS);
      });
      greeting
        .call(
          () => {
            counting = true;
            countFrom = performance.now();
          },
          undefined,
          greetings.length * GREETING_SECONDS - 0.1,
        )
        .to(root.querySelectorAll("[data-pl-count]"), { opacity: 1, duration: 0.18, ease: "power1.out" }, "<");
      // Kalam loads on demand: give it a moment so the greeting doesn't swap faces mid-word.
      const play = () => {
        clearTimeout(fontWait);
        if (greeting && !greeting.isActive() && greeting.progress() === 0) greeting.play();
      };
      fontWait = setTimeout(play, GREETING_FONT_WAIT_MS);
      document.fonts?.ready.then(play).catch(play);
    }

    const announce = () => window.dispatchEvent(new Event(PRELOADER_DONE_EVENT));
    const done = () => {
      html.classList.remove("is-preloading");
      setFinished(true);
    };

    const exit = () => {
      writeStorage(PRELOADED_KEY, "1", "session");
      if (reduced) {
        exitTween = gsap.to(root, { opacity: 0, duration: duration.fast, onComplete: () => (announce(), done()) });
        return;
      }
      const shutters = [...root.querySelectorAll<HTMLElement>("[data-pl-shutter]")].filter((s) => s.offsetParent !== null);
      exitTween = gsap
        .timeline({ onComplete: done })
        .to(root.querySelectorAll("[data-pl-fade]"), { opacity: 0, duration: 0.16, ease: "power1.in" })
        // The hero name assembles as the shutters part.
        .add(announce, "-=0.04")
        .to(
          shutters,
          {
            yPercent: (i: number) => (i % 2 === 0 ? -101 : 101),
            duration: 0.5,
            ease: "power3.inOut",
            stagger: { amount: 0.16, from: "center" },
          },
          "<",
        );
    };

    const tick = () => {
      if (!counting) return;
      let target = 0.35 * fonts + 0.35 * page + 0.3 * slabProgress();
      if (seconds(began) > COUNT_DEADLINE_SECONDS) target = 1;
      const goal = reduced ? target : Math.min(target, seconds(countFrom) / MIN_COUNT_SECONDS);

      shown = reduced ? goal : shown + (goal - shown) * 0.35;
      if (goal >= 1 && shown > 0.97) shown = 1;
      counter.textContent = String(Math.round(shown * 100));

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
      greeting?.kill();
      clearTimeout(fontWait);
      html.classList.remove("is-preloading");
    };
  }, [showing]);

  if (!showing) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="preloader fixed inset-0 z-[120] overflow-hidden">
      <div className="preloader-shutters cols-only">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} data-pl-shutter="" />
        ))}
      </div>

      {/* Greetings stack in one cell and crossfade; hidden until the effect plays them. */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        {site.preloader.greetings.map((g) => (
          <span
            key={g}
            data-pl-greeting=""
            className="preloader-greeting t-h2 col-start-1 row-start-1 font-hand font-light text-ink opacity-0"
          >
            {g}
          </span>
        ))}
      </div>

      <div className="wrap relative flex h-full flex-col justify-between py-6 sm:py-8">
        <p data-pl-fade="" data-pl-count="" className="preloader-count t-mono text-muted">
          <span id={TIME_ID} suppressHydrationWarning>
            {time ? `${time} ${site.preloader.locationSuffix}` : ""}
          </span>
        </p>
        <InlineScript html={puneDateTimeScript(TIME_ID, site.preloader.locationSuffix)} />

        <div data-pl-fade="" data-pl-count="" className="preloader-count">
          <p className="t-hero font-display font-extrabold tabular-nums">
            <span ref={counterRef}>0</span>
          </p>
          <p className="t-mono mt-6 normal-case text-muted">{typeset(site.preloader.line)}</p>
        </div>
      </div>
    </div>
  );
}
