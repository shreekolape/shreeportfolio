"use client";

import { useEffect, useRef, type MouseEventHandler } from "react";
import { scramble } from "@/lib/scramble";
import { prefersReducedMotion } from "@/lib/typography";
import { SmartLink } from "./SmartLink";

type ChipProps = {
  label: string;
  /** link: hover pulses the dot and scrambles the text. status: static dot. tag: no dot. */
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
 * The one chip: every small button, tag, status and label link. A deep-paper
 * pill with a hairline border, a 6px dot and mono uppercase text. Renders a
 * link (`href`), a button (`onClick`) or plain text; the real label is always
 * in the DOM and only an aria-hidden copy scrambles on hover.
 */
export function Chip({ label, variant = "tag", live, off, className = "", href, download, onClick, ...rest }: ChipProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);

  const decode = () => {
    if (variant !== "link" || !textRef.current || prefersReducedMotion()) return;
    cancel.current();
    cancel.current = scramble(textRef.current, label, 320);
  };

  const classes = `chip chip-${variant} ${className}`;
  const content = (
    <>
      {variant === "status" && <span aria-hidden="true" className={`chip-dot ${off || live === false ? "chip-dot-off" : ""}`} />}
      {variant === "link" ? (
        <>
          <span className="sr-only">{label}</span>
          <span ref={textRef} aria-hidden="true">
            {label}
          </span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </>
  );

  if (href !== undefined) {
    return (
      <SmartLink href={href} download={download} data-sound="" onPointerEnter={decode} className={classes} {...rest}>
        {content}
      </SmartLink>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} onPointerDown={(e) => e.stopPropagation()} data-sound="" onPointerEnter={decode} className={classes} {...rest}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes} onPointerEnter={decode}>
      {content}
    </span>
  );
}
