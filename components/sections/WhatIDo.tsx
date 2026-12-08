import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";
import { ServiceIndex } from "./ServiceIndex";

/** Home: the things I can build, as an editorial index. */
export function WhatIDo() {
  const { label, countWord, heading, intro, rows } = home.whatIDo;
  return (
    <section aria-labelledby="what-i-do-heading" className="services">
      <SectionRule />
      <div className="wrap section-y">
        <SectionHead id="what-i-do-heading" index="03" label={label} title={heading} count={countLabel(rows.length, countWord)} intro={intro} />
        <ServiceIndex />
      </div>
    </section>
  );
}
