"use client";

import { useHeroCue } from "@/hooks/useHeroCue";
import { AssembleText } from "@/components/type/AssembleText";

/**
 * The giant hero name. It assembles only while something covered the screen
 * (preloader or curtain), so a repeat-visit reload never flashes it apart.
 * `data-hero-name` is where the Slab reads the letter positions it refracts.
 */
export function HeroName({ name }: { name: string }) {
  const { ready, covered } = useHeroCue();
  return (
    <AssembleText
      as="h1"
      text={name.split(" ").join("\n")}
      play={ready && covered}
      className="hero-name t-hero relative font-display font-extrabold uppercase"
      data-hero-name=""
      id="hero-heading"
    />
  );
}
