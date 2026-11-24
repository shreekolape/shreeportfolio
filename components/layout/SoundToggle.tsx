"use client";

import { site } from "@/content/site";
import { useSound } from "@/providers/SoundProvider";
import { Chip } from "@/components/ui/Chip";

/** Header toggle. Sound is off by default; the choice persists in localStorage. */
export function SoundToggle() {
  const { enabled, toggle } = useSound();
  const { label, on, off } = site.soundToggle;

  return (
    <Chip
      variant="status"
      onClick={toggle}
      off={!enabled}
      // Padded to "Off", so switching never nudges the nav.
      label={`${label} ${(enabled ? on : off).padEnd(3, " ")}`}
      aria-pressed={enabled}
      aria-label={`${label}: ${enabled ? on : off}`}
    />
  );
}
