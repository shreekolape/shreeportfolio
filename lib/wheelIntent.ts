/**
 * Whether a wheel event over a carousel is meant for it. Horizontal scrolling
 * (trackpad, or shift + wheel) always is. A mouse wheel's vertical notches are
 * only when the page has been still for a moment, so scrolling past the
 * carousel is never trapped. Returns the step direction, the horizontal
 * distance, or null to let the page scroll.
 */
export function wheelIntent(e: WheelEvent, lastPageScroll: number): { dx: number } | { step: 1 | -1 } | null {
  if (e.ctrlKey) return null; // pinch zoom
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return { dx: e.deltaX };
  if (e.shiftKey && e.deltaY) return { dx: e.deltaY };
  const notch = e.deltaMode === 1 || (Math.abs(e.deltaY) >= 80 && Number.isInteger(e.deltaY));
  if (!notch || performance.now() - lastPageScroll < 350) return null;
  return { step: e.deltaY > 0 ? 1 : -1 };
}
