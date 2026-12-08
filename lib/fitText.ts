import { parseAccents } from "./typography";

/*
 * How wide a line of fitted type (Unbounded 800, uppercase, -0.02em: see .fit-text)
 * is, in em, so CSS alone can size it edge to edge from its container.
 * Known lines are measured exactly (with kerning); anything else adds up the
 * font's letter widths, which lands within about 1% on the safe side.
 */
const MEASURED: Record<string, number> = {
  WORK: 3.986,
  LAB: 2.584,
  ABOUT: 4.451,
  VIVIN: 3.509,
  "CHRIST TCEA": 8.3,
  "SWAMINI FOODS": 10.574,
  "BEING RELEVANT": 10.809,
  MITTINAV: 6.258,
  KOVA: 3.471,
  TVACHA: 5.327,
  TANNABANNA: 9.211,
  "SHREE KOLAPE": 9.449,
  "SHEET NOT FOUND.": 11.985,
  "SHEET NOT": 7.048,
  "FOUND.": 4.715,
  "START A": 5.273,
  "404": 2.635,
  CHRIST: 4.655,
  TCEA: 3.423,
  SWAMINI: 5.945,
  FOODS: 4.407,
  BEING: 3.913,
  RELEVANT: 6.674,
  SHREE: 4.173,
  KOLAPE: 5.054,
};

const DISPLAY: Record<string, number> = {
  "0": 0.915, "1": 0.516, "2": 0.83, "3": 0.83, "4": 0.86, "5": 0.797, "6": 0.847, "7": 0.749, "8": 0.885, "9": 0.847, A: 0.957, B: 0.875,
  C: 0.922, D: 0.916, E: 0.783, F: 0.761, G: 0.95, H: 0.927, I: 0.342, J: 0.795, K: 0.862, L: 0.752, M: 1.235, N: 0.963,
  O: 0.95, P: 0.805, Q: 0.951, R: 0.843, S: 0.837, T: 0.809, U: 0.864, V: 0.931, W: 1.355, X: 0.876, Y: 0.92, Z: 0.799,
  " ": 0.222, ".": 0.294, "&": 0.941, "-": 0.357,
};

/** Instrument Serif Italic, for `*accent*` words (lowercase). */
const SERIF: Record<string, number> = {
  a: 0.474, b: 0.431, c: 0.351, d: 0.474, e: 0.348, f: 0.273, g: 0.401, h: 0.476, i: 0.288, j: 0.266, k: 0.447, l: 0.24, m: 0.745,
  n: 0.521, o: 0.414, p: 0.45, q: 0.425, r: 0.368, s: 0.302, t: 0.272, u: 0.508, v: 0.412, w: 0.609, x: 0.45, y: 0.418, z: 0.385,
};

/** Never quite 100%: a sub-pixel of room, so a fitted line can't overflow. */
const SAFETY = 1.004;

/**
 * The empty space (in em) before a straight-stemmed first letter. Fitted
 * titles pull it out, so their ink starts on the column like everything else.
 */
export function leftBearing(text: string): number {
  return /^[BDEFHIKLMNPRU]/i.test(text) ? 0.06 : 0;
}

export function fitEm(text: string): number {
  const known = MEASURED[text.toUpperCase()];
  if (known) return +(known * SAFETY).toFixed(3);
  let em = 0;
  for (const part of parseAccents(text)) {
    for (const ch of part.text) {
      em += part.accent ? (SERIF[ch.toLowerCase()] ?? 0.45) - 0.01 : (DISPLAY[ch.toUpperCase()] ?? 0.9);
    }
  }
  return +(em * SAFETY).toFixed(3);
}

/**
 * Giant section titles (Unbounded 800, uppercase, -0.04em tracking): each
 * word's ink width, the empty space before its first letter, and its advance
 * (the layout box), in em, measured from the rendered font. CSS sizes the
 * word from its container (100cqw / ink) and pulls the lead out, so the ink
 * runs exactly edge to edge from the first paint. useGiantFit checks the
 * advance in the browser and corrects only if the font renders differently.
 */
const GIANT: Record<string, { ink: number; lead: number; adv: number }> = {
  WORK: { ink: 3.9425, lead: 0.01, adv: 3.906 },
  LAB: { ink: 2.47, lead: 0.065, adv: 2.524 },
  SERVICES: { ink: 6.0425, lead: 0.035, adv: 6.0692 },
  "KIND WORDS": { ink: 7.9025, lead: 0.065, adv: 7.9604 },
  SHREE: { ink: 4.03, lead: 0.04, adv: 4.073 },
};

export function giantFit(text: string): { ink: number; lead: number; adv: number } {
  const known = GIANT[text.toUpperCase()];
  // Measured ink is exact: a hair of room (0.15%) is enough.
  if (known) return { ...known, ink: +(known.ink * 1.0015).toFixed(4) };
  // Unknown word: the -0.02em estimate, less the extra tracking.
  const adv = +(fitEm(text) - 0.02 * text.length).toFixed(4);
  return { ink: adv, lead: leftBearing(text), adv };
}
