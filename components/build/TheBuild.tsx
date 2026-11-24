"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SectionRule } from "@/components/grid/SectionRule";
import { BuildPinned } from "./BuildPinned";
import { BuildStatic } from "./BuildStatic";

/**
 * The Build: a brief becoming a live site in four stages. Server-rendered as
 * four still panels; roomy desktop windows with motion allowed swap to the
 * pinned scroll, so nothing here depends on JavaScript or WebGL.
 */
export function TheBuild() {
  const pinned = useMediaQuery(
    "(min-width: 64rem) and (min-height: 44rem) and (prefers-reduced-motion: no-preference)",
    false,
  );

  // The swap changes the page's height: everything below needs new trigger positions.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pinned]);

  return (
    <section aria-labelledby="build-heading" className="relative">
      <SectionRule />
      {pinned ? (
        <BuildPinned />
      ) : (
        <BuildStatic />
      )}
    </section>
  );
}
