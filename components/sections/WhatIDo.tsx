import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { Dial } from "@/components/dial/Dial";
import { BlurReveal } from "@/components/type/BlurReveal";

/** Home: the things I can build, on The Dial. */
export function WhatIDo() {
  const { heading } = home.whatIDo;
  return (
    <section aria-labelledby="what-i-do-heading" className="overflow-hidden">
      <SectionRule />
      <div className="wrap pb-12 pt-24 sm:pt-36">
        <BlurReveal id="what-i-do-heading" as="h2" text={heading} className="t-display font-display font-bold uppercase" />
      </div>
      <Dial label={heading} />
    </section>
  );
}
