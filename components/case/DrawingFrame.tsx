import type { ReactNode } from "react";

/** A drawing frame: a thin white line with + registration marks at its corners. */
export function DrawingFrame({ children, className = "", aspect = "16 / 9" }: { children: ReactNode; className?: string; aspect?: string }) {
  return (
    <div className={`relative border border-line-strong ${className}`} style={{ aspectRatio: aspect }}>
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
