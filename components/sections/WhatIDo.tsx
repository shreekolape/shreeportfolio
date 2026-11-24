import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { Dial } from "@/components/dial/Dial";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";

/** Home: the things I can build, on The Dial. */
export function WhatIDo() {
  const { label, countWord, heading, rows } = home.whatIDo;
  return (
    <section aria-labelledby="what-i-do-heading" className="overflow-x-clip">
      <SectionRule />
      <div className="section-y">
        <div className="wrap pb-16">
          <SectionHead id="what-i-do-heading" label={countLabel(label, rows.length, countWord)} title={heading} />
        </div>
        <Dial label={heading} />
      </div>
    </section>
  );
}
