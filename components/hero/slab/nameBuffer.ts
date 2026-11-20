/**
 * Paints what sits behind the glass: the paper (with the page's radial
 * falloff) and the giant hero name, letter for letter where the browser laid
 * it out. The Slab's transmission material samples this in screen space, so
 * the name it refracts lines up with the real HTML name around it.
 */
export function drawNameBuffer(target: HTMLCanvasElement, glCanvas: HTMLCanvasElement, nameEl: HTMLElement, dpr: number) {
  const area = glCanvas.getBoundingClientRect();
  target.width = Math.max(1, Math.round(area.width * dpr));
  target.height = Math.max(1, Math.round(area.height * dpr));
  const ctx = target.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const root = getComputedStyle(document.documentElement);
  const paper = root.getPropertyValue("--paper").trim() || "#0a2a8f";
  const paperDeep = root.getPropertyValue("--paper-deep").trim() || "#061a5c";
  const ink = root.getPropertyValue("--ink").trim() || "#f4f7ff";

  // The page background: ellipse 120% × 90% at 50% 38% of the viewport (scrolled to the top).
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = area.top + window.scrollY;
  ctx.fillStyle = paperDeep;
  ctx.fillRect(0, 0, area.width, area.height);
  ctx.save();
  ctx.translate(vw * 0.5 - area.left, vh * 0.38 - top);
  ctx.scale(vw * 1.2, vh * 0.9);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0.35, paper);
  gradient.addColorStop(1, paperDeep);
  ctx.fillStyle = gradient;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();

  // The name: each character sits in its own mask span (see AssembleText).
  const style = getComputedStyle(nameEl);
  const size = parseFloat(style.fontSize);
  const upper = style.textTransform === "uppercase";
  ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText("H");
  const ascent = metrics.fontBoundingBoxAscent;
  const descent = metrics.fontBoundingBoxDescent;
  // Masks have 0.03em of padding on each side so wide glyphs never clip.
  const padding = 0.03 * size;

  for (const char of nameEl.querySelectorAll<HTMLElement>("[data-char]")) {
    const mask = char.parentElement;
    if (!mask) continue;
    // The mask never moves (only the character inside it animates), so this is the resting position.
    const r = mask.getBoundingClientRect();
    const x = r.left - area.left + padding;
    const baseline = r.top - area.top + (r.height - (ascent + descent)) / 2 + ascent;
    const text = char.textContent ?? "";
    ctx.fillText(upper ? text.toUpperCase() : text, x, baseline);
  }
}
