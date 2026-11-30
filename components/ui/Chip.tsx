"use client";

import type { MouseEventHandler } from "react";
import { SmartLink } from "./SmartLink";

type ChipProps = {
  label: string;
  /** link: a hairline pill that darkens its border on hover. status: a dot inside the pill. tag: plain. */
  variant?: "link" | "status" | "tag";
  /** A status: vermilion dot when true; when false (launched, delivered…) the dot is muted. */
  live?: boolean;
  /** Dims the dot (e.g. a toggle that is off). */
  off?: boolean;
  className?: string;
  /** Renders a link. */
  href?: string | null;
  download?: boolean;
  /** Renders a button. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  "data-cursor"?: string;
};

/**
 * The one chip: every small button, tag, status and label link. A hairline
 * pill with mono uppercase text; only a status carries a dot, inside the
 * pill. Renders a link (`href`), a button (`onClick`) or plain text.
 */
export function Chip({ label, variant = "tag", live, off, className = "", href, download, onClick, ...rest }: ChipProps) {
  const classes = `chip chip-${variant} ${className}`;
  const content = (
    <>
      {variant === "status" && <span aria-hidden="true" className={`chip-dot ${off || live === false ? "chip-dot-off" : ""}`} />}
      <span>{label}</span>
    </>
  );

  if (href !== undefined) {
    return (
      <SmartLink href={href} download={download} data-sound="" className={classes} {...rest}>
        {content}
      </SmartLink>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} onPointerDown={(e) => e.stopPropagation()} data-sound="" className={classes} {...rest}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes}>
      {content}
    </span>
  );
}
