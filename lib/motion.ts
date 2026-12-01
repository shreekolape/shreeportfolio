// Shared animation timing so every motion on the site feels like one system.

export const ease = {
  /** Entrances: text, sections, reveals. */
  out: "power3.out",
  /** Big entrances (hero words). */
  outStrong: "expo.out",
  /** Screen-covering moves: curtain, preloader exit. */
  inOut: "power3.inOut",
  inOutStrong: "expo.inOut",
} as const;

export const duration = {
  fast: 0.3,
  base: 0.6,
  slow: 0.95,
  hero: 1.1,
} as const;

export const stagger = {
  tight: 0.06,
  base: 0.08,
} as const;

/**
 * `mounted`: set once the app has hydrated.
 * `navigated`: set the moment the first client navigation starts (before the
 * new page mounts), so a page can tell "arrived by navigation, behind the
 * curtain" from "loaded fresh". Unlike `mounted`, it can't be flipped by
 * React's development double effects.
 * `sharedHero`: the path a screenshot is zooming into; that page's hero shows
 * live straight away instead of playing its wireframe wipe.
 * `covered`: the page-transition panel is over the screen right now (from the
 * click until it starts to lift). In-page reveals wait for it via afterReveal().
 */
export const appState: { mounted: boolean; navigated: boolean; sharedHero: string | null; covered: boolean } = {
  mounted: false,
  navigated: false,
  sharedHero: null,
  covered: false,
};

let waiting: Array<() => void> = [];

/**
 * Runs `cb` now, or, while the transition panel covers the screen, the moment
 * it starts to lift: so text rises and image cuts play where they can be
 * seen, never behind the panel. Returns a cancel function.
 */
export function afterReveal(cb: () => void): () => void {
  if (!appState.covered) {
    cb();
    return () => {};
  }
  waiting.push(cb);
  return () => {
    waiting = waiting.filter((w) => w !== cb);
  };
}

/** The panel covers the screen (TransitionProvider only). */
export function coverScreen() {
  appState.covered = true;
}

/** The panel starts to lift: release everything that was waiting (TransitionProvider only). */
export function releaseReveal() {
  appState.covered = false;
  const run = waiting;
  waiting = [];
  run.forEach((cb) => cb());
}
