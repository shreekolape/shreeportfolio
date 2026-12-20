// Builds the k.shree logo files from Fraunces, as outlines (no webfont needed to show them).
// Run: npm run brand. Writes public/brand/*, app/opengraph-image.png (+ .alt.txt) and
// components/brand/markPath.ts (the mark's geometry, for the header's inline SVG).
//
// Fonts: static instances of Fraunces (OFL, see assets/brand/Fraunces-OFL.txt), cut from the
// google/fonts variable files with fontTools: SemiBold at wght 600 / opsz 144 (SOFT 0, WONK 0),
// Italic at wght 400 / opsz 48.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "brand");

const SAFFRON = "#C8661C";
const SAFFRON_BRIGHT = "#E8822A";
const INK = "#161514";
const PAPER = "#F3F0EA";
const TEXT_2 = "#4D4842";
const DARK = "#141414";

async function loadFont(file) {
  const buf = await readFile(path.join(ROOT, "assets", "brand", file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const roman = await loadFont("Fraunces-SemiBold.ttf");
const italic = await loadFont("Fraunces-Italic.ttf");
const EM = roman.unitsPerEm;
/** The x-height, from the "x" itself (the font's OS/2 value belongs to the variable default). */
const X_HEIGHT = roman.charToGlyph("x").getBoundingBox().y2;

const r2 = (n) => Math.round(n * 100) / 100;

/** Path data for a glyph's outline, after mapping each point through `map` (font units in, SVG units out). */
function outline(glyph, map) {
  return glyph.path.commands
    .map((c) => {
      const p = (x, y) => map(x, y).map(r2).join(" ");
      if (c.type === "M") return `M${p(c.x, c.y)}`;
      if (c.type === "L") return `L${p(c.x, c.y)}`;
      if (c.type === "Q") return `Q${p(c.x1, c.y1)} ${p(c.x, c.y)}`;
      if (c.type === "C") return `C${p(c.x1, c.y1)} ${p(c.x2, c.y2)} ${p(c.x, c.y)}`;
      return "Z";
    })
    .join("");
}

/**
 * The mark: the lowercase "k", mirrored (short arm pointing left), with a saffron dot
 * above the tip of that arm. In font units, with the glyph's ink box at (0, 0): the dot's
 * diameter is `dot` em, its left edge 0.03em in from the glyph's left, its bottom 0.07em
 * above the x-height.
 */
function mark(dot = 0.14) {
  const k = roman.charToGlyph("k");
  const box = k.getBoundingBox();
  const d = outline(k, (x, y) => [box.x2 - x, box.y2 - y]);
  const r = (dot * EM) / 2;
  const cx = 0.03 * EM + r;
  const cy = box.y2 - (X_HEIGHT + 0.07 * EM) - r;
  return { d, dot: { cx: r2(cx), cy: r2(cy), r: r2(r) }, width: box.x2 - box.x1, height: box.y2, top: Math.min(0, cy - r) };
}

/** A line of text as outlines: one path for the letters, one for the full stop at `dotAt` (drawn apart, for its own colour). */
function setLine(font, text, { size, tracking = 0, x = 0, baseline = 0, dotAt }) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  let pen = x;
  let letters = "";
  let dot = "";
  const boxes = [];
  glyphs.forEach((g, i) => {
    const map = (gx, gy) => [pen + gx * scale, baseline - gy * scale];
    const d = outline(g, map);
    if (i === dotAt) dot += d;
    else letters += d;
    const b = g.getBoundingBox();
    if (g.path.commands.length) boxes.push([pen + b.x1 * scale, baseline - b.y2 * scale, pen + b.x2 * scale, baseline - b.y1 * scale]);
    const kern = i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) : 0;
    pen += (g.advanceWidth + kern) * scale + tracking * size;
  });
  const box = boxes.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  return { letters, dot, box: { x1: box[0], y1: box[1], x2: box[2], y2: box[3], w: box[2] - box[0], h: box[3] - box[1] } };
}

/** The wordmark: k.shree, Fraunces 600, -0.03em, the full stop on its own. */
const wordmark = (size, x = 0, baseline = 0) => setLine(roman, "k.shree", { size, tracking: -0.03, x, baseline, dotAt: 1 });
/** The tagline: Ideas Engineered Better., Fraunces Italic 400, the final full stop on its own. */
const tagline = (size, x = 0, baseline = 0) => setLine(italic, "Ideas Engineered Better.", { size, x, baseline, dotAt: 23 });

/** The mark scaled into a box `size` tall, centred on (cx, cy) by its ink. */
function placedMark(m, { size, cx, cy, k, dot }) {
  const s = size / m.height;
  const tx = cx - (m.width * s) / 2;
  const ty = cy - ((m.height - m.top) * s) / 2 - m.top * s;
  return `<g transform="translate(${r2(tx)} ${r2(ty)}) scale(${s.toFixed(5)})"><path fill="${k}" d="${m.d}"/><circle fill="${dot}" cx="${m.dot.cx}" cy="${m.dot.cy}" r="${m.dot.r}"/></g>`;
}

const svg = (w, h, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}"${extra}>${body}</svg>\n`;

await mkdir(OUT, { recursive: true });
const write = (file, data) => writeFile(path.join(OUT, file), data);
const png = (source, w, h = w) => sharp(Buffer.from(source), { density: 600 }).resize(w, h).png({ compressionLevel: 9 }).toBuffer();

// mark.svg: tight, with even padding, transparent.
const m = mark();
const pad = 0.05 * EM;
const markSvg = svg(m.width + 2 * pad, m.height - m.top + 2 * pad, `<g transform="translate(${pad} ${r2(pad - m.top)})"><path fill="${INK}" d="${m.d}"/><circle fill="${SAFFRON}" cx="${m.dot.cx}" cy="${m.dot.cy}" r="${m.dot.r}"/></g>`);
await write("mark.svg", markSvg);

// mark-dark.svg: the profile picture, the mark centred on a dark circle.
const D = 1000;
const markDark = svg(D, D, `<circle cx="${D / 2}" cy="${D / 2}" r="${D / 2}" fill="${DARK}"/>${placedMark(m, { size: D * 0.56, cx: D / 2, cy: D / 2, k: PAPER, dot: SAFFRON_BRIGHT })}`);
await write("mark-dark.svg", markDark);

// wordmark.svg: outlined, letters in ink, saffron full stop.
const wm = wordmark(EM);
const wmPad = 0.04 * EM;
await write(
  "wordmark.svg",
  svg(wm.box.w + 2 * wmPad, wm.box.h + 2 * wmPad, `<g transform="translate(${r2(wmPad - wm.box.x1)} ${r2(wmPad - wm.box.y1)})"><path fill="${INK}" d="${wm.letters}"/><path fill="${SAFFRON}" d="${wm.dot}"/></g>`),
);

// favicon.svg: a dark rounded square, cream mirrored k, bright dot. Checked at 16px: the
// 0.14em dot stays apart from the arm (a dark row between), so it keeps the brand size.
// If it ever merges, raise it here only, to 0.18.
const F = 64;
const favMark = mark(0.14);
const favicon = (rx) => svg(F, F, `<rect width="${F}" height="${F}" rx="${rx}" fill="${DARK}"/>${placedMark(favMark, { size: F * 0.7, cx: F / 2, cy: F / 2, k: PAPER, dot: SAFFRON_BRIGHT })}`);
await write("favicon.svg", favicon(r2(F * 0.22)));
await write("favicon-32.png", await png(favicon(r2(F * 0.22)), 32));
await write("favicon-16.png", await png(favicon(r2(F * 0.22)), 16));
// iOS rounds the corners itself: the touch icon is full bleed.
await write("apple-touch-icon.png", await png(favicon(0), 180));
await write("mark-dark-1080.png", await png(markDark, 1080));

// og-image.png: paper, the wordmark centred, the tagline under it, a small mark in a corner.
const W = 1200;
const H = 630;
const ogWm = wordmark(196);
const ogTag = tagline(46);
const gap = 34;
const blockH = ogWm.box.h + gap + ogTag.box.h;
const wmX = (W - ogWm.box.w) / 2 - ogWm.box.x1;
const wmY = (H - blockH) / 2 - ogWm.box.y1;
const tagX = (W - ogTag.box.w) / 2 - ogTag.box.x1;
const tagY = (H - blockH) / 2 + ogWm.box.h + gap - ogTag.box.y1;
const ogSvg = svg(
  W,
  H,
  [
    `<rect width="${W}" height="${H}" fill="${PAPER}"/>`,
    `<g transform="translate(${r2(wmX)} ${r2(wmY)})"><path fill="${INK}" d="${ogWm.letters}"/><path fill="${SAFFRON}" d="${ogWm.dot}"/></g>`,
    `<g transform="translate(${r2(tagX)} ${r2(tagY)})"><path fill="${TEXT_2}" d="${ogTag.letters}"/><path fill="${SAFFRON}" d="${ogTag.dot}"/></g>`,
    placedMark(m, { size: 44, cx: W - 64, cy: H - 64, k: INK, dot: SAFFRON }),
  ].join(""),
);
const og = await png(ogSvg, W, H);
await write("og-image.png", og);
// The site's share image, by Next.js file convention (pages keep their own titles; Next adds the image).
await writeFile(path.join(ROOT, "app", "opengraph-image.png"), og);
await writeFile(path.join(ROOT, "app", "opengraph-image.alt.txt"), "k.shree, Design & Systems: Ideas Engineered Better.\n");

// The header's inline mark: the same geometry, coloured by CSS.
await writeFile(
  path.join(ROOT, "components", "brand", "markPath.ts"),
  `// Generated by scripts/build-brand-assets.mjs (npm run brand). Do not edit by hand.\n` +
    `/** The k.shree mark in font units: the mirrored Fraunces 600 "k" and its dot. */\n` +
    `export const MARK = ${JSON.stringify({ viewBox: `0 ${r2(m.top)} ${r2(m.width)} ${r2(m.height - m.top)}`, k: m.d, dot: m.dot })} as const;\n`,
);

console.log(`brand: x-height ${X_HEIGHT}/${EM}; mark ${r2(m.width)}×${r2(m.height)}; dot r=${m.dot.r}; wordmark ink ${r2(wm.box.w / EM)}em wide, starts ${r2(wm.box.x1 / EM)}em in`);
