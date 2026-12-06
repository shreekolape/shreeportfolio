import type { ReactNode } from "react";

/** A drawing frame: a thin white line with + registration marks at its corners. */
export function DrawingFrame({
  children,
  className = "",
  aspect = "16 / 9",
  shared,
}: {
  children: ReactNode;
  className?: string;
  aspect?: string;
  /** The image a screenshot zooms into from home (see the TransitionProvider). */
  shared?: boolean;
}) {
  return (
    <div data-shared-hero={shared ? "" : undefined} className={`relative border border-line-strong ${className}`} style={{ aspectRatio: aspect }}>
      {children}
      {[
        ["0%", "0%"],
        ["100%", "0%"],
        ["0%", "100%"],
        ["100%", "100%"],
      ].map(([left, top]) => (
        <span key={left + top} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />
      ))}
    </div>
  );
}
