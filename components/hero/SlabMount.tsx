"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useHeroCue } from "@/hooks/useHeroCue";
import { slabStore } from "@/lib/slabStore";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

// Loaded only on screens that get the live slab, after first paint.
const SlabCanvas = dynamic(() => import("./slab/SlabCanvas"), { ssr: false });

/**
 * Hardware WebGL only. Software renderers (SwiftShader, llvmpipe, WARP) can't
 * run the glass at a usable frame rate, so they get the still image instead.
 */
function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** If WebGL fails at runtime, fall back to the still image instead of breaking the hero. */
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
 * Decides how the Slab appears. Desktop with WebGL: the live 3D slab (a still
 * glass frame under reduced motion). Small screens, low-power devices or no
 * WebGL: the pre-rendered still image (`.slab-still`, shown by CSS through
 * `data-slab` on the hero section). The hero's words never depend on any of it.
 */
export function SlabMount({ url }: { url: string }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLElement | null>(null);
  const nameRef = useRef<HTMLElement | null>(null);
  const { smallScreen, lowPower, reducedMotion } = useMotionPrefs();
  const { ready } = useHeroCue();
  const [mounted, setMounted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(true);
  const [webgl] = useState(() => (typeof window === "undefined" ? false : webglAvailable()));

  const live = !smallScreen && !lowPower && webgl && !failed;

  // Tell CSS which slab to show, and the preloader whether to wait for it.
  useEffect(() => {
    const section = anchorRef.current?.closest("section");
    if (!section) return;
    boxRef.current = section.querySelector<HTMLElement>("[data-slab-box]");
    nameRef.current = section.querySelector<HTMLElement>("[data-hero-name]");
    if (smallScreen) {
      delete section.dataset.slab;
      return;
    }
    section.dataset.slab = live ? "live" : "still";
    if (!live) return;
    slabStore.expect();
    // Lazy-load the canvas after first paint.
    const id = requestAnimationFrame(() => setMounted(true));
    return () => {
      cancelAnimationFrame(id);
      slabStore.reset();
    };
  }, [live, smallScreen]);

  // Render only while the hero is on screen.
  useEffect(() => {
    const section = anchorRef.current?.closest("section");
    if (!section || !live) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(section);
    return () => io.disconnect();
  }, [live]);

  const onReady = useCallback(() => slabStore.settle(), []);
  const onError = useCallback(() => {
    slabStore.settle();
    setFailed(true);
  }, []);

  return (
    <div ref={anchorRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {live && mounted && (
        <SlabBoundary onError={onError}>
          <SlabCanvas
            boxRef={boxRef}
            nameRef={nameRef}
            url={url}
            cued={ready}
            still={reducedMotion}
            inView={inView}
            onReady={onReady}
          />
        </SlabBoundary>
      )}
    </div>
  );
}
