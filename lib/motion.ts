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
 */
export const appState: { mounted: boolean; navigated: boolean; sharedHero: string | null } = {
  mounted: false,
  navigated: false,
  sharedHero: null,
};
