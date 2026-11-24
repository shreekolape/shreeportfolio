"use client";

import { useHeroCue } from "@/hooks/useHeroCue";
import { AssembleText } from "@/components/type/AssembleText";

/**
 * The giant hero name. It assembles only while something covered the screen
 * (preloader or curtain), so a repeat-visit reload never flashes it apart.
 * `data-refract` is where the Slab reads the letter positions it refracts.
 */
export function HeroName({ name }: { name: string }) {
  const { ready, covered } = useHeroCue();
  return (
    <AssembleText
      as="h1"
      text={name.split(" ").join("\n")}
      play={ready && covered}
      // The small negative margin sets the letters, not their side bearings, on the column edge.
      className="t-hero col-span-full -ml-[0.04em] font-display font-extrabold uppercase"
      data-refract=""
      id="hero-heading"
    />
  );
}
