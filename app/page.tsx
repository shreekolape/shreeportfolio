import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { Statement } from "@/components/sections/Statement";
import { TheBuild } from "@/components/build/TheBuild";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Lab } from "@/components/sections/Lab";
import { WhatIDo } from "@/components/sections/WhatIDo";
import { StackMarquee } from "@/components/sections/StackMarquee";
import { SlabStage } from "@/components/hero/SlabStage";
import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";

export const metadata: Metadata = pageMetadata({ description: site.pitch, path: "/" });

// The slab's face cycles through these while the hero is idle.
const covers = featuredProjects.map((p) => p.cover.src).filter((src) => src !== null);

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Intro />
      <TheBuild />
      <SelectedWork />
      <Lab />
      <WhatIDo />
      <StackMarquee />
      <SlabStage url={home.hero.slab.url} screens={covers} />
    </>
  );
}
