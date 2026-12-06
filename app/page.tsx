import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/sections/Hero";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { CutZone } from "@/components/sections/CutZone";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Lab } from "@/components/sections/Lab";
import { WhatIDo } from "@/components/sections/WhatIDo";

export const metadata: Metadata = pageMetadata({ description: site.pitch, path: "/" });

/** Hero (paper) → proof strip → Selected Work (paper) → the Lab (ink, cutting over Work) → Services (paper) → footer (ink). */
export default function Home() {
  return (
    <>
      <Hero />
      <ProofStrip />
      <CutZone work={<SelectedWork />} lab={<Lab />} />
      <WhatIDo />
    </>
  );
}
