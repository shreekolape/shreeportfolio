/**
 * The primary button's saffron square and white arrow, flush to its right edge.
 * Decorative: the label names the action. `down` points it down (to a place further down the page).
 */
export function CtaArrow({ down = false }: { down?: boolean }) {
  return (
    <span aria-hidden="true" className="cta-arrow" data-down={down || undefined}>
      <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="miter">
        <path d="M2 9h13.5M10 3.5 15.5 9 10 14.5" />
      </svg>
    </span>
  );
}
