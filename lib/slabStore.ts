// Shared state between the hero's 3D Slab and the preloader.

/** "none": no 3D slab on this page or device, so there's nothing to wait for. */
type SlabState = "none" | "loading" | "ready";

let state: SlabState = "none";

export const slabStore = {
  get: (): SlabState => state,
  /** The hero is about to load the 3D slab. */
  expect() {
    if (state === "none") state = "loading";
  },
  /** First frame rendered, or loading failed: either way, stop waiting. */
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
