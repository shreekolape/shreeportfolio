import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";
import { ServiceIndex } from "./ServiceIndex";

/** Home: the things I can build, as an editorial index. */
export function WhatIDo() {
  const { label, countWord, heading, rows } = home.whatIDo;
  return (
    <section aria-labelledby="what-i-do-heading">
      <SectionRule />
      <div className="wrap section-y">
        <SectionHead id="what-i-do-heading" label={countLabel(label, rows.length, countWord)} title={heading} />
        <ServiceIndex />
      </div>
    </section>
  );
}
