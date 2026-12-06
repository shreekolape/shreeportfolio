import { lab } from "@/content/lab";
import { pageMetadata } from "@/lib/metadata";
import { nextLabSheet } from "@/lib/sheets";
import { LabIndex } from "@/components/lab/LabIndex";
import { NextInLab } from "@/components/lab/NextInLab";
import { SectionRule } from "@/components/grid/SectionRule";
import { PageTitle } from "@/components/type/PageTitle";

export const metadata = pageMetadata({ title: lab.index.heading, description: lab.index.intro, path: "/lab" });

/** The Lab: an index of concept sites. */
export default function LabPage() {
  const { heading, intro } = lab.index;
  return (
    <>
      <div className="page-top wrap pb-24 sm:pb-32">
        <PageTitle title={heading} />
        <div className="sheet mt-14">
          <p className="t-lead col-span-full md:col-span-7 lg:col-span-7">{intro}</p>
        </div>
      </div>
      <SectionRule />
      <LabIndex />
      <SectionRule />
      <div className="wrap section-y">
        <NextInLab sheet={nextLabSheet} />
      </div>
    </>
  );
}
