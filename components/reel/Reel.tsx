"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { notes } from "@/content/notes";
import { reel } from "@/content/reel";
import { site } from "@/content/site";
import type { Project } from "@/content/types";
import { isLive, statusWord } from "@/lib/projectStatus";
import { hardwareWebGL } from "@/lib/webgl";
import { wheelIntent } from "@/lib/wheelIntent";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";
import { usePageTransition } from "@/providers/TransitionProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { MarkupNote } from "@/components/type/MarkupNote";
import { Chip } from "@/components/ui/Chip";
import type { ReelState } from "./ReelCanvas";

const ReelCanvas = dynamic(() => import("./ReelCanvas"), { ssr: false });

const mod = (i: number, n: number) => ((i % n) + n) % n;
const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The Reel: a draggable carousel of the featured projects. Desktop with
 * hardware WebGL: planes on a gentle cylinder that bend a little with speed; the
 * centre card is in full colour, its neighbours smaller and tinted into the
 * paper. Everywhere else
 * (and without JavaScript): a swipeable scroll-snap strip of the same links,
 * with a slight bend on touch and flat under reduced motion.
 */
export function Reel({ projects, label }: { projects: readonly Project[]; label: string }) {
  const n = projects.length;
  const { finePointer, reducedMotion, lowPower, smallScreen } = useMotionPrefs();
  const { navigate } = usePageTransition();
  const [webgl] = useState(hardwareWebGL);
  const enhanced = finePointer && !reducedMotion && !lowPower && !smallScreen && webgl;

  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const state = useRef<ReelState>({ pos: 0, target: 0, dragging: false, velocity: 0 });
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  // Load the canvas shortly before it's needed; render it only on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enhanced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [enhanced]);

  const onActive = useCallback((index: number, isLiveNow: boolean) => {
    setActive(index);
    setLive(isLiveNow);
  }, []);

  /** Move by whole cards (the reel is endless; the strip scrolls). */
  const go = useCallback(
    (delta: number) => {
      if (enhanced) {
        state.current.target = Math.round(state.current.target) + delta;
        return;
      }
      const strip = stripRef.current;
      const item = strip?.children[Math.min(n - 1, Math.max(0, active + delta))] as HTMLElement | undefined;
      if (strip && item) {
        strip.scrollTo({ left: item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [active, enhanced, n, reducedMotion],
  );

  const goTo = useCallback((index: number) => {
    const s = state.current;
    const from = Math.round(s.target);
    let delta = mod(index - from, n);
    if (delta > n / 2) delta -= n;
    s.target = from + delta;
  }, [n]);

  // Wheel: trackpads scroll it sideways; a mouse wheel steps cards, then lets the page go on at either end.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enhanced) return;
    let lastScroll = 0;
    let lastStep = 0;
    let snap: ReturnType<typeof setTimeout> | undefined;
    let swipeFrom: number | null = null;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const onWheel = (e: WheelEvent) => {
      const intent = wheelIntent(e, lastScroll);
      if (!intent) return;
      const s = state.current;
      if ("step" in intent) {
        const at = Math.round(s.target);
        if (at + intent.step < 0 || at + intent.step > n - 1) return;
        e.preventDefault();
        e.stopPropagation();
        if (performance.now() - lastStep < 180) return;
        lastStep = performance.now();
        s.target = at + intent.step;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (swipeFrom === null) swipeFrom = Math.round(s.target);
      s.target += intent.dx / 600;
      clearTimeout(snap);
      snap = setTimeout(() => {
        // Even a short swipe moves one card; only a nudge snaps back.
        const moved = s.target - (swipeFrom ?? s.target);
        s.target = Math.abs(moved) > 0.12 && Math.abs(moved) < 0.5 ? (swipeFrom ?? 0) + Math.sign(moved) : Math.round(s.target);
        swipeFrom = null;
      }, 140);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(snap);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("wheel", onWheel);
    };
  }, [enhanced, n]);

  // Drag, with inertia and snap. A press that doesn't move is a click.
  const drag = useRef({ id: -1, x: 0, from: 0, moved: 0, lastX: 0, lastT: 0, v: 0 });
  const cardWidth = () => (boxRef.current?.clientWidth ?? 800) * 1.08;
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!enhanced || e.button !== 0) return;
    const s = state.current;
    drag.current = { id: e.pointerId, x: e.clientX, from: s.pos, moved: 0, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    s.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const s = state.current;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x));
    s.pos = d.from - (e.clientX - d.x) / cardWidth();
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) {
      d.v += (-(e.clientX - d.lastX) / cardWidth() / dt - d.v) * 0.5;
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
    }
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    const s = state.current;
    s.dragging = false;
    if (d.moved > 6) {
      const flick = e.timeStamp - d.lastT < 80 ? d.v * 260 : 0;
      s.target = Math.round(s.pos + Math.max(-1.2, Math.min(1.2, flick)));
      return;
    }
    // A click: the centre card opens its case study, a side card comes to the centre.
    const box = boxRef.current?.getBoundingClientRect();
    if (!box || e.type === "pointercancel") return;
    if (e.clientX < box.left) s.target = Math.round(s.pos) - 1;
    else if (e.clientX > box.right) s.target = Math.round(s.pos) + 1;
    else if (e.clientY >= box.top && e.clientY <= box.bottom) navigate(`/work/${projects[mod(Math.round(s.pos), n)].slug}`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
  };

  // Strip: the card nearest the middle is the active one; on touch, its neighbours bend away a little.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || enhanced) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      [...strip.children].forEach((el, i) => {
        const item = el as HTMLElement;
        const offset = (item.offsetLeft + item.clientWidth / 2 - mid) / item.clientWidth;
        if (Math.abs(offset) < bestD) {
          bestD = Math.abs(offset);
          best = i;
        }
        const card = item.firstElementChild as HTMLElement;
        const bend = Math.max(-1, Math.min(1, offset));
        card.style.transform = reducedMotion ? "" : `perspective(900px) rotateY(${(-bend * 9).toFixed(2)}deg)`;
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    strip.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      strip.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [enhanced, reducedMotion]);

  const project = projects[active];
  const covers = useCovers(projects);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="relative"
    >
      <div
        className={enhanced ? "reel-stage" : ""}
        data-cursor={enhanced ? site.cursor.view : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {enhanced && (
          <>
            {near && <ReelCanvas covers={covers} state={state} widthRef={boxRef} visible={visible} onActive={onActive} />}
            <div className="sheet pointer-events-none absolute inset-0 content-center">
              <div ref={boxRef} className="reel-box col-span-8 col-start-3">
                <Chip
                  variant="status"
                  live={isLive(project)}
                  label={statusWord(project)}
                  className={`reel-chip ${live ? "opacity-100" : "opacity-0"}`}
                />
              </div>
            </div>
          </>
        )}
        {/* The slides themselves: a swipe strip, or (behind the 3D reel) the labelled links that keyboards and screen readers use. */}
        <ul ref={stripRef} className={enhanced ? "sr-only" : "reel-strip"}>
          {projects.map((p, i) => (
            <li key={p.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${n}`} className={enhanced ? "" : "reel-slide"} data-side={i === active ? undefined : ""}>
              <TransitionLink
                href={`/work/${p.slug}`}
                data-cursor={site.cursor.view}
                draggable={false}
                onFocus={() => enhanced && goTo(i)}
                className="group block"
              >
                {enhanced ? (
                  `${p.title}: ${p.category}. ${p.homeBlurb ? `${p.homeBlurb.lead} ${p.homeBlurb.body}` : p.oneLiner}`
                ) : (
                  <>
                    <span className="reel-cover relative block aspect-video overflow-hidden border border-line-strong bg-paper-deep">
                      {p.cover.src && (
                        <Image src={p.cover.src} alt={p.cover.alt} fill sizes="(min-width: 1024px) 66vw, 86vw" className="object-cover object-top" />
                      )}
                      <Chip variant="status" live={isLive(p)} label={statusWord(p)} className="!absolute right-3 top-3" />
                    </span>
                    <span className="t-h3 mt-5 block font-display font-bold">{p.title}</span>
                    <span className="t-mono mt-1 block text-muted">
                      {p.category}
                      {p.label && <> · {p.label}</>}
                    </span>
                    <span className="t-small mt-3 block text-muted">
                      <Blurb project={p} />
                    </span>
                  </>
                )}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap sheet mt-8 gap-y-6">
        <div className="col-span-full lg:col-span-8 lg:col-start-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
            <p aria-live="polite" className="t-mono mr-auto text-ink">
              {pad(active)} / {String(n).padStart(2, "0")} — {project.title} · {project.category}
            </p>
            {/* Points at the centre card (or the swipe strip); on narrow screens it sits above the rest, clear of the text. */}
            <div className="max-sm:-order-1 max-sm:basis-full">
              <MarkupNote key={String(enhanced)} note={notes.reel} targetRef={enhanced ? boxRef : stripRef} />
            </div>
            <div className="flex items-center gap-3">
              <Chip variant="link" onClick={() => go(-1)} label={reel.prev} aria-label={reel.prevLabel} />
              <Chip variant="link" onClick={() => go(1)} label={reel.next} aria-label={reel.nextLabel} />
            </div>
          </div>
          {/* Tick marks, like a drawing scale: the neon run is how far along the reel is. */}
          <div aria-hidden="true" className="reel-ticks mt-5">
            {Array.from({ length: n * 8 + 1 }, (_, i) => (
              <i key={i} data-major={i % 8 === 0 ? "" : undefined} data-on={i >= active * 8 && i <= (active + 1) * 8 ? "" : undefined} />
            ))}
          </div>
          {enhanced && (
            <p className="t-small measure mt-6 min-h-[4.5em] text-muted">
              <Blurb project={project} />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** The home description: a project's own plain-language blurb, or its one-liner. */
function Blurb({ project: { homeBlurb, oneLiner } }: { project: Project }) {
  if (!homeBlurb) return oneLiner;
  return (
    <>
      <strong className="font-semibold text-ink">{homeBlurb.lead}</strong> {homeBlurb.body}
    </>
  );
}

/** A stable list of cover URLs, so the canvas never reloads its textures. */
function useCovers(projects: readonly Project[]): readonly string[] {
  const [covers] = useState(() => projects.map((p) => p.cover.src ?? ""));
  return covers;
}
