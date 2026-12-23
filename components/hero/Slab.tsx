"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { slabStore } from "@/lib/slabStore";
import { hardwareWebGL } from "@/lib/webgl";
import { CssSlab } from "./CssSlab";

// three.js only ever loads on roomy desktops with a mouse and real WebGL.
const Slab3D = dynamic(() => import("./Slab3D"), { ssr: false });

export type SlabScreen = { src: string; alt: string; host: string; caption: string };

const STEP_MS = 3400;
const DESKTOP_3D = "(pointer: fine) and (min-width: 64rem) and (prefers-reduced-motion: no-preference)";

/** If WebGL fails at runtime, keep the CSS Slab instead of breaking the page. */
class SlabBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The hero's Slab: an ink device floating over the name, its screen cycling
 * through the concepts and client projects (KOVA → TVACHA → TannaBanna →
 * VIVIN → MittiNav → Christ TCEA → Swamini Foods) while the hero is in view,
 * with a glass glint on each change. The CSS Slab is always rendered (it is
 * what phones get, and what every device sees first); on desktop the 3D Slab
 * takes over once its first frame is ready. A caption names what's showing.
 */
export function Slab({ screens, nowShowing, sheet }: { screens: readonly SlabScreen[]; nowShowing: string; sheet: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const [ready3d, setReady3d] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tilt, setTilt] = useState<CSSProperties | undefined>(undefined);
  const desktop = useMediaQuery(DESKTOP_3D, false);
  // Only probe for WebGL (it creates a context) once the desktop query matches.
  const webgl = useMemo(() => desktop && hardwareWebGL(), [desktop]);
  const use3d = desktop && webgl && !failed;
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", false);

  // Only animate (and render 3D) while the hero is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The cycle.
  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % screens.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [inView, reduced, screens.length]);

  // The preloader waits for the 3D Slab's first frame.
  useEffect(() => {
    if (!use3d) return;
    slabStore.expect();
    return () => slabStore.reset();
  }, [use3d]);

  // The CSS Slab tilts gently toward a mouse (the 3D one does the same itself).
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced || use3d) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ "--ry": `${-17 + x * 14}deg`, "--rx": `${9 - y * 10}deg` } as CSSProperties);
  };

  const onReady = useCallback(() => {
    slabStore.settle();
    setReady3d(true);
  }, []);
  const onError = useCallback(() => {
    slabStore.settle();
    setFailed(true);
  }, []);

  return (
    <div ref={rootRef} className="slab" onPointerMove={onPointerMove} onPointerLeave={() => setTilt(undefined)}>
      <CssSlab screens={screens} index={index} tilt={tilt} hidden={use3d && ready3d} />
      {use3d && (
        <SlabBoundary onError={onError}>
          <Slab3D screens={screens.map((s) => s.src)} index={index} active={inView} onReady={onReady} />
        </SlabBoundary>
      )}
      {/* Every caption sits in one cell, only the current one shown, so the centred line
          keeps the longest one's width and nothing moves as the screens change. */}
      <p className="slab-caption t-mono" aria-live="off">
        <span className="slab-caption-now">
          {screens.map((s, i) => (
            <span key={s.src} data-on={i === index ? "" : undefined}>
              {nowShowing} · {s.caption}
            </span>
          ))}
        </span>
        <span>{sheet}</span>
      </p>
    </div>
  );
}
