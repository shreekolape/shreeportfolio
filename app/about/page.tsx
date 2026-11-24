import { about } from "@/content/about";
import { site } from "@/content/site";
import { skillTiers } from "@/content/skills";
import { workPage } from "@/content/labels";
import { pageMetadata } from "@/lib/metadata";
import { pageInfo } from "@/lib/sheets";
import { JourneyLine } from "@/components/about/JourneyLine";
import { Legend } from "@/components/about/Legend";
import { MethodDiagram } from "@/components/about/MethodDiagram";
import { SignOff } from "@/components/about/SignOff";
import { SitePhoto } from "@/components/about/SitePhoto";
import { SectionRule } from "@/components/grid/SectionRule";
import { LocationPill } from "@/components/layout/LocationPill";
import { AnnotatedStatement } from "@/components/type/AnnotatedStatement";
import { BlurReveal } from "@/components/type/BlurReveal";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";
import { PageTitle } from "@/components/type/PageTitle";

export const metadata = pageMetadata({ title: about.heading, description: site.pitch, path: "/about" });

/** About, "Engineer's Profile". */
export default function AboutPage() {
  const { heading, statement, intro, sections, howIWork } = about;
  const sheet = pageInfo("/about").sheet;
  const [lead, ...rest] = intro.paragraphs;

  return (
    <>
      <div className="page-top wrap pb-24 sm:pb-32">
        <PageTitle label={`${workPage.sheetWord} ${sheet} / ${heading}`} title={heading}>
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
            <BlurReveal text={lead} className="t-lead" />
            <div className="mt-10 grid gap-6 text-muted">
              {rest.map((p) => (
                <BlurReveal key={p} text={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="overflow-x-clip">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="journey-heading" label={countLabel(about.labels.journey[0], about.journey.entries.length, about.labels.journey[1])} title={sections.journey} />
          <JourneyLine />
        </div>
      </section>

      <section aria-labelledby="how-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="how-heading" label={countLabel(about.labels.howIWork[0], howIWork.length, about.labels.howIWork[1])} title={sections.howIWork} />
          <MethodDiagram steps={howIWork} />
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="skills-heading" label={countLabel(about.labels.skills[0], skillTiers.length, about.labels.skills[1])} title={sections.skills} />
          <Legend tiers={skillTiers} />
        </div>
      </section>

      <section aria-label={about.signOff.label}>
        <SectionRule />
        <div className="wrap section-y">
          <SignOff sheet={`${workPage.sheetWord} ${sheet}`} />
        </div>
      </section>
    </>
  );
}
