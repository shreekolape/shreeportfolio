const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";

/**
 * Decodes `text` into `el` through random glyphs. Spaces and punctuation stay
 * put, so mono text never changes width. Returns a cancel that settles it.
 */
export function scramble(el: HTMLElement, text: string, durationMs = 400): () => void {
  const start = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const progress = Math.min(1, Math.max(0, (now - start) / durationMs));
    const settled = Math.floor(progress * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += i < settled || /[\s·—–.,:/°]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (progress < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = text;
  };
}
