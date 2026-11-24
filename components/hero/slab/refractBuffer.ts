/**
 * Paints what sits behind the glass: the paper (with the page's radial
 * falloff) and the giant word behind the slab, exactly where the browser laid
 * it out. The Slab's transmission material samples this in screen space, so
 * what it refracts lines up with the real HTML around it.
 */
export function drawRefractBuffer(
  target: HTMLCanvasElement,
  glCanvas: HTMLCanvasElement,
  word: HTMLElement | null,
  dpr: number,
) {
  const area = glCanvas.getBoundingClientRect();
  target.width = Math.max(1, Math.round(area.width * dpr));
  target.height = Math.max(1, Math.round(area.height * dpr));
  const ctx = target.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const root = getComputedStyle(document.documentElement);
  const paper = root.getPropertyValue("--paper").trim() || "#0a2a8f";
  const paperDeep = root.getPropertyValue("--paper-deep").trim() || "#061a5c";

  // The page background: ellipse 120% × 90% at 50% 38% of the viewport (the canvas fills it when settled).
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  ctx.fillStyle = paperDeep;
  ctx.fillRect(0, 0, area.width, area.height);
  ctx.save();
  ctx.translate(vw * 0.5 - area.left, vh * 0.38);
  ctx.scale(vw * 1.2, vh * 0.9);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0.35, paper);
  gradient.addColorStop(1, paperDeep);
  ctx.fillStyle = gradient;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
  if (!word) return;

  const style = getComputedStyle(word);
  const size = parseFloat(style.fontSize);
  const transform = (text: string) => (style.textTransform === "uppercase" ? text.toUpperCase() : text);
  ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  ctx.fillStyle = style.color;
  ctx.textBaseline = "alphabetic";
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText("H");
  const baseline = (r: DOMRect) => r.top - area.top + (r.height - (ascent + descent)) / 2 + ascent;

  const chars = word.querySelectorAll<HTMLElement>("[data-char]");
  if (!chars.length) {
    // One plain line (a ghost word).
    const r = word.getBoundingClientRect();
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.fillText(transform(word.textContent ?? ""), r.left - area.left, baseline(r));
    return;
  }
  // The hero name: each character sits in its own mask, with 0.03em of padding
  // each side. The mask never moves (only the character inside animates), so
  // this is always the resting position.
  for (const char of chars) {
    const mask = char.parentElement;
    if (!mask) continue;
    const r = mask.getBoundingClientRect();
    ctx.fillText(transform(char.textContent ?? ""), r.left - area.left + 0.03 * size, baseline(r));
  }
}
