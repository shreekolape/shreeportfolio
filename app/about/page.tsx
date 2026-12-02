import type { Viewport } from "next";
import { about } from "@/content/about";
import { site } from "@/content/site";
import { skillTiers } from "@/content/skills";
import { workPage } from "@/content/labels";
import { pageMetadata } from "@/lib/metadata";
import { pageInfo } from "@/lib/sheets";
import { HowRows } from "@/components/about/HowRows";
import { Journey } from "@/components/about/Journey";
import { Legend } from "@/components/about/Legend";
import { SignOff } from "@/components/about/SignOff";
import { SitePhoto } from "@/components/about/SitePhoto";
import { SectionRule } from "@/components/grid/SectionRule";
import { LocationPill } from "@/components/layout/LocationPill";
import { AnnotatedStatement } from "@/components/type/AnnotatedStatement";
import { TextRise } from "@/components/type/TextRise";
import { SectionHead } from "@/components/type/SectionHead";
import { PageTitle } from "@/components/type/PageTitle";

export const metadata = pageMetadata({ title: about.heading, description: site.pitch, path: "/about" });
/** The browser chrome matches the ink page. */
export const viewport: Viewport = { themeColor: "#161514", colorScheme: "light" };

/** About, "Engineer's Profile": the site's one ink page (`data-page-theme` sets the tokens). */
export default function AboutPage() {
  const { heading, statement, intro, sections, howIWork } = about;
  const sheet = pageInfo("/about").sheet;
  const [lead, ...rest] = intro.paragraphs;

  return (
    <div data-page-theme="ink">
      <div className="page-top wrap pb-24 sm:pb-32">
        <PageTitle title={heading} tone="ink">
          <LocationPill />
        </PageTitle>
        <AnnotatedStatement items={statement} className="mt-16 sm:mt-24" />
      </div>

      {/* Clipped sideways: the taped photo is rotated past the margins. */}
      <section aria-label={sections.intro} className="overflow-x-clip">
        <SectionRule />
        <div className="wrap sheet gap-y-14 section-y">
          <SitePhoto />
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <TextRise text={lead} className="t-lead" />
            <div className="mt-10 grid gap-6 text-muted">
              {rest.map((p) => (
                <TextRise key={p} text={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-heading">
        <SectionRule />
        <Journey
          heading={
            <SectionHead id="journey-heading" index="01" label={about.labels.journey} title={sections.journey} />
          }
        />
      </section>

      <section aria-labelledby="how-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="how-heading" index="02" label={about.labels.howIWork} title={sections.howIWork} />
          <HowRows steps={howIWork} />
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="skills-heading" index="03" label={about.labels.skills} title={sections.skills} />
          <Legend tiers={skillTiers} />
        </div>
      </section>

      <section aria-label={about.signOff.label}>
        <SectionRule />
        <div className="wrap section-y">
          <SignOff sheet={`${workPage.sheetWord} ${sheet}`} />
        </div>
      </section>
    </div>
  );
}
