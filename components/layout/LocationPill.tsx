"use client";

import { site } from "@/content/site";
import { usePuneClock } from "@/hooks/usePuneClock";

/**
 * "Based in Pune, IN · HH:MM" in live Pune time, with a 16px wireframe globe
 * whose meridians turn slowly (still under reduced motion).
 */
export function LocationPill({ className = "" }: { className?: string }) {
  const time = usePuneClock();

  return (
    <p
      className={`t-mono inline-flex min-h-8 items-center gap-2 whitespace-nowrap rounded-full border border-line px-3 text-muted ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1" className="shrink-0 text-ink">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M1.5 8h13M2.6 4.6h10.8M2.6 11.4h10.8" opacity="0.6" />
        <ellipse cx="8" cy="8" rx="6.5" ry="6.5" className="globe-meridian" />
        <ellipse cx="8" cy="8" rx="6.5" ry="6.5" className="globe-meridian globe-meridian-late" />
      </svg>
      <span>
        {site.header.location} · <time className="tabular-nums text-ink">{time ?? "--:--"}</time>
      </span>
    </p>
  );
}
