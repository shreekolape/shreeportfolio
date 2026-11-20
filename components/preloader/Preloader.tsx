"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { duration, ease, stagger } from "@/lib/motion";
import { PRELOADED_KEY, PRELOADER_DONE_EVENT } from "@/lib/preloader";
import { slabProgress } from "@/lib/slabStore";
import { typeset } from "@/lib/typography";
import { readStorage, writeStorage } from "@/lib/storage";
import { formatPuneDateTime, puneDateTimeScript } from "@/lib/time";
import { usePuneClock } from "@/hooks/usePuneClock";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { InlineScript } from "@/components/ui/InlineScript";

const TIME_ID = "preloader-time";
/** Never finish faster than this, so the counter reads as a count, not a flash. */
const MIN_SECONDS = 1.3;
/** Never block longer than this, even if loading stalls. */
const MAX_SECONDS = 9;
/** Each greeting holds about this long before crossfading to the next. */
const GREETING_SECONDS = 0.35;
/** Wait at most this long for Kalam before greeting in the fallback face. */
const GREETING_FONT_WAIT_MS = 800;
/** Major grid lines (160px) drawn across the screen: enough for 1920 × 1280. */
const LINE_COLUMNS = 12;
const LINE_ROWS = 8;

const noopSubscribe = () => () => {};
const wasPreloaded = () => readStorage(PRELOADED_KEY, "session") === "1";

/**
 * First visit per session: a handwritten greeting (Hello → नमस्ते → नमस्कार),
 * then the blueprint's major grid lines draw in with the live Pune date/time
 * and a 0–100 counter tied to fonts, page load and the hero's 3D slab. On
 * exit the lines retract, the panel fades, and the hero name assembles.
 * Reduced motion skips the greeting and the line drawing.
 * Repeat visits are hidden before paint by the <head> script (data-preloaded).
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

    // The counter starts once the greeting has played.
    let start = performance.now();
    let counting = reduced;
    let shown = 0;
    let exiting = false;
    let exitTween: gsap.core.Timeline | gsap.core.Tween | null = null;
    let greeting: gsap.core.Timeline | null = null;
    let fontWait: ReturnType<typeof setTimeout> | undefined;

    if (!reduced) {
      const greetings = [...root.querySelectorAll<HTMLElement>("[data-pl-greeting]")];
      const count = root.querySelectorAll<HTMLElement>("[data-pl-count]");
      const lines = root.querySelectorAll<HTMLElement>("[data-pl-line]");
      gsap.set(lines, {
        opacity: 1,
        scaleX: (_: number, el: HTMLElement) => (el.dataset.plLine === "h" ? 0 : 1),
        scaleY: (_: number, el: HTMLElement) => (el.dataset.plLine === "v" ? 0 : 1),
      });
      const step = GREETING_SECONDS;
      const fade = 0.18;
      greeting = gsap.timeline({ paused: true });
      greetings.forEach((g, i) => {
        greeting!.to(g, { opacity: 1, duration: fade, ease: "power1.out" }, i * step);
        // Crossfade: each greeting leaves as the next arrives; the last one simply fades.
        greeting!.to(g, { opacity: 0, duration: fade, ease: "power1.in" }, (i + 1) * step);
      });
      greeting
        .to(lines, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "power3.out", stagger: 0.03 }, greetings.length * step + 0.1)
        .to(count, { opacity: 1, duration: 0.3, ease: "power1.out" }, "<0.15")
        // Count from the moment the counter appears, while the lines are still drawing.
        .call(
          () => {
            counting = true;
            start = performance.now();
          },
          undefined,
          "<",
        );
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
      const lines = root.querySelectorAll<HTMLElement>("[data-pl-line]");
      exitTween = gsap
        .timeline({ onComplete: done })
        .to(root.querySelectorAll("[data-pl-fade]"), {
          opacity: 0,
          y: -16,
          duration: 0.4,
          stagger: stagger.tight,
          ease: "power2.in",
        })
        // The lines retract the way they came: toward their far ends.
        .to(
          lines,
          {
            scaleX: (_: number, el: HTMLElement) => (el.dataset.plLine === "h" ? 0 : 1),
            scaleY: (_: number, el: HTMLElement) => (el.dataset.plLine === "v" ? 0 : 1),
            transformOrigin: (_: number, el: HTMLElement) => (el.dataset.plLine === "h" ? "right center" : "center bottom"),
            duration: 0.5,
            ease: "power3.in",
            stagger: 0.02,
          },
          "-=0.2",
        )
        // The hero name assembles as the panel fades away.
        .add(announce, "-=0.1")
        .to(root, { opacity: 0, duration: duration.base, ease: ease.inOut }, "<");
    };

    const tick = () => {
      if (!counting) return;
      const elapsed = (performance.now() - start) / 1000;
      let target = 0.35 * fonts + 0.35 * page + 0.3 * slabProgress();
      if (elapsed > MAX_SECONDS) target = 1;
      const goal = Math.min(target, reduced ? 1 : elapsed / MIN_SECONDS);

      shown = reduced ? goal : shown + (goal - shown) * 0.12;
      if (goal >= 1 && shown > 0.995) shown = 1;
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
    <div
      ref={rootRef}
      aria-hidden="true"
      className="preloader fixed inset-0 z-[120] flex flex-col justify-between overflow-hidden bg-paper px-4 py-6 sm:px-8 sm:py-8"
    >
      {/* The blueprint's major grid, on the same 160px lines as the page's grid. */}
      {Array.from({ length: LINE_COLUMNS }, (_, i) => (
        <span
          key={`v${i}`}
          data-pl-line="v"
          className="preloader-line absolute inset-y-0 w-px origin-top bg-ink/25"
          style={{ left: `calc(${i + 1} * var(--grid-major))` }}
        />
      ))}
      {Array.from({ length: LINE_ROWS }, (_, i) => (
        <span
          key={`h${i}`}
          data-pl-line="h"
          className="preloader-line absolute inset-x-0 h-px origin-left bg-ink/25"
          style={{ top: `calc(${i + 1} * var(--grid-major))` }}
        />
      ))}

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

      <p data-pl-fade="" data-pl-count="" className="preloader-count t-mono relative text-muted">
        <span id={TIME_ID} suppressHydrationWarning>
          {time ? `${time} ${site.preloader.locationSuffix}` : ""}
        </span>
      </p>
      <InlineScript html={puneDateTimeScript(TIME_ID, site.preloader.locationSuffix)} />

      <div data-pl-count="" className="preloader-count relative">
        <p
          data-pl-fade=""
          className="t-hero font-display font-extrabold tabular-nums"
        >
          <span ref={counterRef}>0</span>
        </p>
        <p data-pl-fade="" className="t-mono mt-6 normal-case text-muted">
          {typeset(site.preloader.line)}
        </p>
      </div>
    </div>
  );
}
