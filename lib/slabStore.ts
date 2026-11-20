// Lets the preloader count the Slab's loading as part of "100".
// "none": this page has no 3D slab (or it can't load), so there's nothing to wait for.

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
