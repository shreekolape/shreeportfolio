"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHeroCue } from "@/hooks/useHeroCue";
import { slabStore, useSlotsVersion } from "@/lib/slabStore";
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
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/** If WebGL fails at runtime, fall back to the still image instead of breaking the page. */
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

export type SlotName = "hero" | "build";
export type Slot = { name: SlotName; el: HTMLElement; box: HTMLElement; refract: HTMLElement | null };

function findSlot(name: SlotName): Slot | null {
  const el = document.querySelector<HTMLElement>(`[data-slab-slot="${name}"]`);
  const section = el?.closest("section");
  const box = section?.querySelector<HTMLElement>("[data-slab-box]");
  if (!el || !section || !box) return null;
  return { name, el, box, refract: section.querySelector<HTMLElement>("[data-refract]") };
}

/**
 * The one Slab. A single canvas lives in a host element that moves between
 * the hero's slot and The Build's slot, whichever is on screen, so there is
 * only ever one WebGL context and one transmission object.
 *
 * Desktop with hardware WebGL: the live slab (a still glass frame under
 * reduced motion). Small screens, low-power devices, software or no WebGL:
 * the pre-rendered still, shown by CSS through html[data-slab]. The page's
 * words never depend on any of it.
 */
export function SlabStage({ url, screens }: { url: string; screens: readonly string[] }) {
  const { smallScreen, lowPower, reducedMotion } = useMotionPrefs();
  const { ready } = useHeroCue();
  const slotsVersion = useSlotsVersion();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [visible, setVisible] = useState(true);
  const [failed, setFailed] = useState(false);
  const [webgl] = useState(() => (typeof window === "undefined" ? false : webglAvailable()));

  const live = !smallScreen && !lowPower && webgl && !failed;

  // Tell CSS which slab to show, and the preloader whether to wait for it.
  useEffect(() => {
    const html = document.documentElement;
    if (smallScreen) return;
    html.dataset.slab = live ? "live" : "still";
    if (!live) {
      return () => {
        delete html.dataset.slab;
      };
    }
    slabStore.expect();
    const el = document.createElement("div");
    el.style.cssText = "position:absolute;inset:0;pointer-events:none";
    // Lazy-load the canvas after first paint.
    const id = requestAnimationFrame(() => setHost(el));
    return () => {
      cancelAnimationFrame(id);
      el.remove();
      setHost(null);
      slabStore.reset();
      delete html.dataset.slab;
    };
  }, [live, smallScreen]);

  // Move the host to the slot on screen; render only while one of them is.
  useEffect(() => {
    if (!host) return;
    const slots = (["hero", "build"] as const).map(findSlot).filter((s) => s !== null);
    const ratios = new Map<Element, number>(slots.map((s) => [s.el, 0]));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target, e.isIntersecting ? Math.max(e.intersectionRect.height, 1) : 0);
        const best = slots.reduce<Slot | null>(
          (a, b) => ((ratios.get(b.el) ?? 0) > (a ? (ratios.get(a.el) ?? 0) : 0) ? b : a),
          null,
        );
        setVisible(best !== null);
        if (best) setSlot((current) => (current?.el === best.el ? current : best));
      },
      { rootMargin: "80px 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75] },
    );
    slots.forEach((s) => io.observe(s.el));
    return () => io.disconnect();
  }, [host, slotsVersion]);

  useEffect(() => {
    if (host && slot) slot.el.appendChild(host);
  }, [host, slot]);

  const onReady = useCallback(() => slabStore.settle(), []);
  const onError = useCallback(() => {
    slabStore.settle();
    setFailed(true);
  }, []);

  if (!host || !slot) return null;
  return createPortal(
    <SlabBoundary onError={onError}>
      <SlabCanvas
        slot={slot}
        url={url}
        screens={screens}
        cued={ready}
        still={reducedMotion}
        visible={visible}
        onReady={onReady}
      />
    </SlabBoundary>,
    host,
  );
}
