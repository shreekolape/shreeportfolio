import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { GiantHead } from "@/components/type/GiantHead";
import { ServiceIndex } from "./ServiceIndex";

/** Home: the things I can build, as an editorial index. */
export function WhatIDo() {
  const { title, more, heading, intro, rows } = home.whatIDo;
  const shown = rows.slice(0, 4).map((r) => ({ label: r.title }));
  const labels = rows.length > 4 ? [...shown, { label: more.replace("{n}", String(rows.length - 4)) }] : shown;
  return (
    <section aria-labelledby="what-i-do-heading" className="services">
      <SectionRule />
      <div className="wrap section-y">
        <GiantHead id="what-i-do-heading" title={title} labels={labels} sub={heading} intro={intro} />
        <ServiceIndex />
      </div>
    </section>
  );
}
