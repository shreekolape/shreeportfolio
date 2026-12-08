"use client";

import { useEffect, useRef } from "react";
import { useHeroCue } from "@/hooks/useHeroCue";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ+/-✦";
const HOLD_MS = 2200;
const SCRAMBLE_MS = 700;
/** Characters settle left to right, this far apart, after a short all-glyph start. */
const SETTLE_START_MS = 160;
const SETTLE_STEP_MS = 35;
/** How long the word takes to grow or shrink to the new length. */
const LENGTH_MS = 350;
/** Glyphs change this often (every frame would just flicker). */
const GLYPH_MS = 60;
/** A scramble glyph's box, in em of the word: see .role-glyph. */
const GLYPH_EM = 0.62 * 0.7;

/** Instrument Serif Italic advance widths (em), for the width reserved before fonts load. */
const SERIF: Record<string, number> = {
  a: 0.474, b: 0.431, c: 0.351, d: 0.474, e: 0.348, f: 0.273, g: 0.401, h: 0.476, i: 0.288, j: 0.266, k: 0.447, l: 0.24, m: 0.745,
  n: 0.521, o: 0.414, p: 0.45, q: 0.425, r: 0.368, s: 0.302, t: 0.272, u: 0.508, v: 0.412, w: 0.609, x: 0.45, y: 0.418, z: 0.385,
};
const serifEm = (word: string) => [...word].reduce((em, ch) => em + (SERIF[ch.toLowerCase()] ?? 0.3), 0);

/** The width the word needs at its widest: the widest word, or the longest one mid-scramble. */
function reserveEm(words: readonly string[], widest: number) {
  const longest = Math.max(...words.map((w) => w.length));
  return +(Math.max(widest, longest * GLYPH_EM) * 1.02).toFixed(3);
}

/**
 * The hero's role line: "I'm your" and a word that scrambles into the next
 * one (designer. → developer. → store builder. → …). Unsettled characters
 * are random mono glyphs; they settle left to right into the serif word.
 * The word's box keeps the width of the widest word, so nothing on the line
 * ever moves. It runs on requestAnimationFrame straight into one span (no
 * React renders), only while the hero is on screen and the tab is visible.
 * Reduced motion shows `still` and nothing moves. Screen readers hear
 * `spoken` once; the changing word is hidden from them.
 */
export function RoleScramble({ lead, words, still, spoken }: { lead: string; words: readonly string[]; still: string; spoken: string }) {
  const lineRef = useRef<HTMLParagraphElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const { ready, reduced } = useHeroCue();

  // Measure the reserved width once the serif has loaded (kept in em, so it scales with the clamp).
  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const probe = document.createElement("span");
      probe.className = "role-word";
      probe.style.cssText = "position:absolute;visibility:hidden;min-width:0;white-space:pre";
      el.parentElement?.appendChild(probe);
      const size = parseFloat(getComputedStyle(probe).fontSize) || 1;
      let widest = 0;
      for (const w of words) {
        probe.textContent = w;
        widest = Math.max(widest, probe.getBoundingClientRect().width / size);
      }
      probe.remove();
      el.style.minWidth = `${reserveEm(words, widest)}em`;
    };
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [words]);

  // The loop.
  useEffect(() => {
    const line = lineRef.current;
    const el = wordRef.current;
    if (!line || !el || !ready || reduced) return;

    let index = Math.max(0, words.indexOf(still));
    let hold = 0;
    let raf = 0;
    let visible = true;
    let running = false;

    const settle = (word: string) => {
      el.textContent = word;
    };

    const scrambleTo = (from: string, to: string) => {
      const start = performance.now();
      const glyphs: string[] = [];
      let glyphAt = -Infinity;
      let shown = "";
      const frame = (now: number) => {
        const t = now - start;
        const grow = Math.min(1, t / LENGTH_MS);
        const length = Math.round(from.length + (to.length - from.length) * grow);
        const fresh = now - glyphAt >= GLYPH_MS;
        if (fresh) glyphAt = now;

        // Each frame is built from fresh nodes, so no existing node ever moves
        // (a moved node would count as a layout shift; new ones don't).
        let done = t >= SCRAMBLE_MS;
        let key = "";
        const cells: [string, boolean][] = [];
        for (let i = 0; i < length; i++) {
          const target = to[i];
          if (target === " ") cells.push([" ", false]);
          else if (target !== undefined && t >= SETTLE_START_MS + i * SETTLE_STEP_MS) cells.push([target, false]);
          else {
            if (fresh || !glyphs[i]) glyphs[i] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
            cells.push([glyphs[i], true]);
            done = false;
          }
          key += (cells[i][1] ? "g" : "s") + cells[i][0];
        }
        if (key !== shown) {
          shown = key;
          el.replaceChildren(
            ...cells.map(([ch, glyph]) => {
              const span = document.createElement("span");
              span.textContent = ch;
              if (glyph) span.className = "role-glyph";
              return span;
            }),
          );
        }
        if (length !== to.length) done = false;

        if (done) {
          settle(to);
          raf = 0;
          wait();
        } else raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    const wait = () => {
      window.clearTimeout(hold);
      hold = window.setTimeout(() => {
        if (!visible || document.hidden) return;
        const from = words[index];
        index = (index + 1) % words.length;
        scrambleTo(from, words[index]);
      }, HOLD_MS);
    };

    const stop = () => {
      window.clearTimeout(hold);
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        settle(words[index]);
      }
      running = false;
    };
    const resume = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      wait();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
      else stop();
    });
    io.observe(line);
    const onVisibility = () => (document.hidden ? stop() : resume());
    document.addEventListener("visibilitychange", onVisibility);
    resume();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [ready, reduced, words, still]);

  return (
    <p ref={lineRef} className="hero-role">
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true">
        {lead}{" "}
        <span ref={wordRef} className="role-word" style={{ minWidth: `${reserveEm(words, Math.max(...words.map(serifEm)))}em` }}>
          {still}
        </span>
      </span>
    </p>
  );
}
