import { MARK } from "./markPath";

const [, , W, H] = MARK.viewBox.split(" ").map(Number);

/**
 * The k.shree mark: the Fraunces "k", mirrored, with a saffron dot in its
 * crook. Inline SVG, `size` px tall; the k takes the text colour and the dot
 * the current accent (saffron on paper, the brighter saffron on ink).
 * Decorative: whatever it sits in carries the name.
 */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={MARK.viewBox}
      width={Math.round((size * W) / H * 100) / 100}
      height={size}
      className={`brand-mark ${className}`}
    >
      <path d={MARK.k} fill="currentColor" />
      <circle cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} className="brand-mark-dot" />
    </svg>
  );
}
