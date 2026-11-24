import { useSyncExternalStore } from "react";

// Shared state between the Slab's canvas and the rest of the page.

/** "none": this page has no 3D slab (or it can't load), so there's nothing to wait for. */
type SlabState = "none" | "loading" | "ready";

let state: SlabState = "none";

export const slabStore = {
  get: (): SlabState => state,
  /** The hero is about to load the 3D slab. */
  expect() {
    if (state === "none") state = "loading";
  },
  /** First live frame rendered, or loading failed: either way, stop waiting. */
  settle() {
    state = "ready";
  },
  /** The hero unmounted. */
  reset() {
    state = "none";
  },
};

/** 0–1 progress contribution for the preloader. */
export const slabProgress = () => (state === "loading" ? 0 : 1);

/** The Build's scroll, read by the canvas every frame: 0 = slab arriving, 1 = settled on the stage. */
export const buildScroll = { arrive: 1 };

// Slots come and go (The Build's stage only exists on roomy desktops): the Slab looks again when told.
let slotsVersion = 0;
const slotListeners = new Set<() => void>();

export function slotsChanged() {
  slotsVersion += 1;
  slotListeners.forEach((l) => l());
}

export function useSlotsVersion(): number {
  return useSyncExternalStore(
    (onChange) => {
      slotListeners.add(onChange);
      return () => slotListeners.delete(onChange);
    },
    () => slotsVersion,
    () => 0,
  );
}

// Which featured project the slab's face is showing (null: plain glass).
let showing: number | null = null;
const listeners = new Set<() => void>();

export function setShowing(next: number | null) {
  if (next === showing) return;
  showing = next;
  listeners.forEach((l) => l());
}

export function useShowing(): number | null {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => showing,
    () => null,
  );
}
