"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { home } from "@/content/home";
import { site } from "@/content/site";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { gsap } from "@/lib/gsap";
import { wheelIntent } from "@/lib/wheelIntent";
import { Chip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { DialControls, rememberDialHint } from "./DialControls";

/** Degrees between neighbouring cards (one major tick of the protractor). */
const STEP = 15;

/**
 * The Dial: the things I can build, fanned along a large protractor whose
 * centre sits below the screen. The card at the top is live; the others are
 * smaller, dimmed wireframes. Turn it with the control bar, by dragging (with
 * inertia and snap), by wheel, arrow keys, or a click on a card. DOM and CSS
 * transforms only. Small screens swipe a strip with a shallow arc (with the
 * same bar); reduced motion and no JavaScript get a flat grid.
 */
export function Dial({ label }: { label: string }) {
  const { rows, comingSoon, conceptDemo } = home.whatIDo;
  const max = (rows.length - 1) * STEP;
  const enhanced = useMediaQuery("(min-width: 64rem) and (prefers-reduced-motion: no-preference)", false);

  const strip = useMediaQuery("(max-width: 63.98rem) and (prefers-reduced-motion: no-preference)", false);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const angle = useRef({ v: 0, target: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const touch = useCallback(() => {
    setTouched(true);
    rememberDialHint();
  }, []);

  const render = useCallback(() => {
    const { v } = angle.current;
    listRef.current?.querySelectorAll<HTMLElement>(".dial-card").forEach((el, i) => {
      const a = i * STEP - v;
      el.style.setProperty("--a", `${a.toFixed(3)}deg`);
      el.toggleAttribute("data-far", Math.abs(a) > 50);
    });
    discRef.current?.style.setProperty("--a", `${(-v).toFixed(3)}deg`);
    setActive(Math.round(v / STEP));
  }, []);

  const turnTo = useCallback(
    (index: number, duration = 0.7) => {
      const s = angle.current;
      s.target = Math.min(max, Math.max(0, index * STEP));
      tween.current?.kill();
      tween.current = gsap.to(s, { v: s.target, duration, ease: "power3.out", onUpdate: render });
    },
    [max, render],
  );
  const step = useCallback(
    (d: number) => {
      touch();
      turnTo(Math.round(angle.current.target / STEP) + d);
    },
    [touch, turnTo],
  );
  /** The control bar, in either mode. */
  const go = (d: number) => {
    if (enhanced) return step(d);
    const list = listRef.current;
    const card = list?.children[Math.min(rows.length - 1, Math.max(0, active + d))] as HTMLElement | undefined;
    if (list && card) list.scrollTo({ left: card.offsetLeft - (list.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  };

  useEffect(() => {
    if (!enhanced) return;
    render();
    return () => {
      tween.current?.kill();
    };
  }, [enhanced, render]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enhanced) return;
    let lastScroll = 0;
    let lastStep = 0;
    let swipe = 0;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const onWheel = (e: WheelEvent) => {
      const intent = wheelIntent(e, lastScroll);
      if (!intent) return;
      const at = Math.round(angle.current.target / STEP);
      if ("dx" in intent) {
        e.preventDefault();
        e.stopPropagation();
        swipe += intent.dx;
        if (Math.abs(swipe) < 60 || performance.now() - lastStep < 160) return;
        lastStep = performance.now();
        step(Math.sign(swipe));
        swipe = 0;
        return;
      }
      // At either end, let the page go on.
      if (at + intent.step < 0 || at + intent.step > rows.length - 1) return;
      e.preventDefault();
      e.stopPropagation();
      if (performance.now() - lastStep < 160) return;
      lastStep = performance.now();
      step(intent.step);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("wheel", onWheel);
    };
  }, [enhanced, rows.length, step]);

  // Drag along the arc. A press that doesn't move is a click on a card.
  const drag = useRef({ id: -1, x: 0, from: 0, moved: 0, lastX: 0, lastT: 0, v: 0 });
  // Same proportion as --r in the CSS.
  const radius = () => (listRef.current?.querySelector<HTMLElement>(".dial-card")?.offsetWidth ?? 440) * 3.9;
  const degrees = (px: number) => (px / radius()) * (180 / Math.PI);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!enhanced || e.button !== 0 || (e.target as Element).closest("a")) return;
    tween.current?.kill();
    drag.current = { id: e.pointerId, x: e.clientX, from: angle.current.v, moved: 0, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x));
    if (d.moved <= 5) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const raw = d.from - degrees(e.clientX - d.x);
    // Past either end it resists.
    angle.current.v = raw < 0 ? raw * 0.3 : raw > max ? max + (raw - max) * 0.3 : raw;
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) {
      d.v += (-degrees(e.clientX - d.lastX) / dt - d.v) * 0.5;
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
    }
    render();
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (d.moved <= 5) {
      // Not a drag: keep whatever was under way (a card's own click handles the rest).
      turnTo(Math.round(angle.current.v / STEP), 0.3);
      return;
    }
    const flick = e.timeStamp - d.lastT < 80 ? d.v * 220 : 0;
    touch();
    turnTo(Math.round((angle.current.v + flick) / STEP), 0.9);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!enhanced || !d) return;
    e.preventDefault();
    step(d);
  };

  // Strip (small screens): cards dip along a shallow arc as they leave the middle.
  useEffect(() => {
    const list = listRef.current;
    if (!list || enhanced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const strip = list.scrollWidth > list.clientWidth + 4;
      const mid = list.scrollLeft + list.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      [...list.children].forEach((el, i) => {
        const card = el as HTMLElement;
        const d = Math.abs(card.offsetLeft + card.clientWidth / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
        const o = strip ? Math.max(-1.5, Math.min(1.5, (card.offsetLeft + card.clientWidth / 2 - mid) / card.clientWidth)) : 0;
        card.style.transform = o ? `translateY(${(o * o * 14).toFixed(1)}px) rotate(${(o * 2.5).toFixed(2)}deg)` : "";
      });
      if (strip) setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    list.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      list.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      [...list.children].forEach((el) => ((el as HTMLElement).style.transform = ""));
    };
  }, [enhanced]);

  return (
    <div role="group" aria-label={label} onKeyDown={onKeyDown}>
      <div
        ref={rootRef}
        tabIndex={enhanced ? 0 : undefined}
        role={enhanced ? "group" : undefined}
        aria-label={enhanced ? label : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={enhanced ? "dial" : "dial-flat"}
      >
        {enhanced && (
          <>
            <div ref={discRef} aria-hidden="true" className="dial-disc">
              <Protractor />
            </div>
            <span aria-hidden="true" className="dial-pointer" />
          </>
        )}
        <ul ref={listRef} className="dial-list">
          {rows.map((row, i) => {
            const on = !enhanced || i === active;
            return (
              <li key={row.title} className="dial-card" data-on={on ? "" : undefined} data-soon={row.comingSoon ? "" : undefined}>
                <div className="dial-face">
                  <div className="dial-top">
                    <p aria-hidden="true" className="t-mono dial-number">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    {row.conceptDemo && <Chip label={conceptDemo} className="dial-tag" />}
                  </div>
                  <div className="dial-media">
                    <MediaFrame media={row.mockup} aspect="16 / 9" sizes="(min-width: 1024px) 30vw, 90vw" className="!rounded-none" />
                    <svg aria-hidden="true" viewBox="0 0 160 90" preserveAspectRatio="none" className="dial-cross">
                      <path d="M0 0L160 90M160 0L0 90" vectorEffect="non-scaling-stroke" />
                    </svg>
                  </div>
                  <h3 className="dial-title t-h3 mt-5 font-display font-bold">
                    {enhanced && !row.comingSoon && i !== active ? (
                      <button
                        type="button"
                        onClick={() => {
                          touch();
                          turnTo(i);
                        }}
                        className="dial-button"
                      >
                        {row.title}
                      </button>
                    ) : (
                      row.title
                    )}
                  </h3>
                  <div className="dial-copy">
                    <p className="t-small mt-2 text-muted">{row.body}</p>
                    {row.proof && <Chip variant="link" href={row.proof.href} label={row.proof.label} data-cursor={site.cursor.view} className="mt-4" />}
                    {row.comingSoon && <Chip variant="status" label={comingSoon} className="mt-4" />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {(enhanced || strip) && (
        <DialControls active={active} total={rows.length} title={rows[active]?.title ?? ""} touched={touched} hint={enhanced} onStep={go} />
      )}
    </div>
  );
}

/** Minor ticks every 3°, major every 15° with mono labels. */
function Protractor() {
  return (
    <svg viewBox="-1000 -1000 2000 2000" className="h-full w-full overflow-visible">
      <g fill="none" stroke="var(--line-strong)">
        <circle r="1000" vectorEffect="non-scaling-stroke" />
        <circle r="952" vectorEffect="non-scaling-stroke" strokeOpacity="0.4" />
        {Array.from({ length: 120 }, (_, i) => {
          const major = i % 5 === 0;
          return (
            <line key={i} x1="0" x2="0" y1="-1000" y2={major ? -964 : -984} transform={`rotate(${i * 3})`} vectorEffect="non-scaling-stroke" />
          );
        })}
      </g>
      <g fill="var(--muted)" fontSize="11" textAnchor="middle" style={{ fontFamily: "var(--font-mono)" }}>
        {Array.from({ length: 24 }, (_, i) => (
          <text key={i} y="-936" transform={`rotate(${i * 15})`}>
            {i * 15}°
          </text>
        ))}
      </g>
    </svg>
  );
}
