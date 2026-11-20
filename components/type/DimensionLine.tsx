import type { ReactNode } from "react";

/**
 * A drawing dimension line: a hairline with end ticks that measures the
 * element it sits beside, with its label in the gap (e.g. "W 1440").
 * Stretch it to the measured element's width (or height when vertical).
 */
export function DimensionLine({
  label,
  orientation = "horizontal",
  className,
}: {
  label?: ReactNode;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const vertical = orientation === "vertical";
  const tick = vertical ? "h-px w-[9px]" : "h-[9px] w-px";
  const rule = vertical ? "w-px flex-1" : "h-px flex-1";

  return (
    <div
      className={[
        "flex items-center text-muted",
        vertical ? "h-full flex-col" : "w-full",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span aria-hidden="true" className={`${tick} shrink-0 bg-line-strong`} />
      <span aria-hidden="true" className={`${rule} bg-line-strong`} />
      {label && (
        <span className={["t-mono shrink-0 whitespace-nowrap", vertical ? "py-2 [writing-mode:vertical-rl]" : "px-3"].join(" ")}>
          {label}
        </span>
      )}
      <span aria-hidden="true" className={`${rule} bg-line-strong`} />
      <span aria-hidden="true" className={`${tick} shrink-0 bg-line-strong`} />
    </div>
  );
}
