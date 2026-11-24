import { parseAccents } from "./typography";

/*
 * How wide a line of fitted type (Syne 800, uppercase, -0.02em: see .fit-text)
 * is, in em, so CSS alone can size it edge to edge from its container.
 * Known lines are measured exactly (with kerning); anything else adds up the
 * font's letter widths, which lands within about 1% on the safe side.
 */
const MEASURED: Record<string, number> = {
  VIVIN: 4.36,
  "CHRIST TCEA": 11.12,
  "SWAMINI FOODS": 13.839,
  "BEING RELEVANT": 14.41,
  MITTINAV: 7.945,
  WORK: 5.509,
  ABOUT: 5.919,
  LAB: 3.183,
  KOVA: 4.47,
  TVACHA: 6.861,
  TANNABANNA: 11.73,
  "THE LAB": 6.933,
  "SHREE KOLAPE": 12.763,
};

const SYNE: Record<string, number> = {
  A: 1.16, B: 1.14, C: 1.316, D: 1.302, E: 1.14, F: 1.128, G: 1.34, H: 1.28, I: 0.42, J: 1.004, K: 1.215, L: 0.943, M: 1.58,
  N: 1.3, O: 1.33, P: 1.177, Q: 1.33, R: 1.232, S: 1.056, T: 1.1, U: 1.289, V: 1.16, W: 1.882, X: 1.14, Y: 1.07, Z: 1.2,
  " ": 0.31, ".": 0.354, "&": 1.22, "-": 0.59,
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
  return /^[BDEFHIKLMNPRU]/i.test(text) ? 0.07 : 0;
}

export function fitEm(text: string): number {
  const known = MEASURED[text.toUpperCase()];
  if (known) return +(known * SAFETY).toFixed(3);
  let em = 0;
  for (const part of parseAccents(text)) {
    for (const ch of part.text) {
      em += part.accent ? (SERIF[ch.toLowerCase()] ?? 0.45) - 0.01 : (SYNE[ch.toUpperCase()] ?? 1.2) - 0.02;
    }
  }
  return +(em * SAFETY).toFixed(3);
}
