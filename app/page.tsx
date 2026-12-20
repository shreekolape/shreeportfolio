import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/sections/Hero";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { Together } from "@/components/sections/Together";
import { CutZone } from "@/components/sections/CutZone";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Lab } from "@/components/sections/Lab";
import { WhatIDo } from "@/components/sections/WhatIDo";
import { Testimonials } from "@/components/sections/Testimonials";
import { showTestimonials, testimonials } from "@/content/testimonials";

export const metadata: Metadata = pageMetadata({ description: site.brand.description, path: "/" });

/**
 * Hero (paper) → proof strip → How We Work Together (paper) → Selected Work (paper) → the Lab (ink, cutting
 * over Work) → Services (paper) → Kind words (paper; only once switched on in
 * content/testimonials.ts) → footer (ink).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <ProofStrip />
      <Together />
      <CutZone work={<SelectedWork />} lab={<Lab />} />
      <WhatIDo />
      {showTestimonials && testimonials.length > 0 && <Testimonials />}
    </>
  );
}
