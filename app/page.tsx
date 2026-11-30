import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/sections/Hero";
import { Statement } from "@/components/sections/Statement";
import { TheBuild } from "@/components/build/TheBuild";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Lab } from "@/components/sections/Lab";
import { WhatIDo } from "@/components/sections/WhatIDo";
import { StackMarquee } from "@/components/sections/StackMarquee";
import { SlabStage } from "@/components/hero/SlabStage";
import { home } from "@/content/home";

export const metadata: Metadata = pageMetadata({ description: site.pitch, path: "/" });

// The slab's face cycles through these while the hero is idle.
const screens = home.hero.slab.cycle.map((s) => s.src);

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <TheBuild />
      <SelectedWork />
      <Lab />
      <WhatIDo />
      <StackMarquee />
      <SlabStage url={home.hero.slab.url} screens={screens} />
    </>
  );
}
