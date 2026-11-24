"use client";

import { useShowing } from "@/lib/slabStore";

/**
 * "NOW SHOWING — VIVIN": the project on the slab's face while it cycles.
 * Decorative (the projects are listed further down); keeps its line height so
 * nothing moves when it appears.
 */
export function SlabNowShowing({ prefix, titles }: { prefix: string; titles: readonly string[] }) {
  const showing = useShowing();
  return (
    <p aria-hidden="true" className="slab-now t-mono mt-2 text-muted">
      {showing === null ? " " : `${prefix} — ${titles[showing]}`}
    </p>
  );
}
