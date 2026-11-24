import { about } from "@/content/about";
import { notes } from "@/content/notes";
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
import { MarkupNote } from "@/components/type/MarkupNote";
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
        <div className="wrap sheet gap-y-14 py-24 sm:py-32">
          <SitePhoto />
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <BlurReveal text={lead} className="t-lead" />
            <div className="mt-10 grid gap-6 text-muted">
              {rest.map((p) => (
                <BlurReveal key={p} text={p} />
              ))}
            </div>
            <MarkupNote note={notes.lateNight} className="mt-5" />
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className="overflow-x-clip">
        <SectionRule />
        <div className="wrap py-24 sm:py-32">
          <BlurReveal id="journey-heading" as="h2" text={sections.journey} className="t-display font-display font-bold uppercase" />
          <JourneyLine />
        </div>
      </section>

      <section aria-labelledby="how-heading">
        <SectionRule />
        <div className="wrap py-24 sm:py-32">
          <BlurReveal id="how-heading" as="h2" text={sections.howIWork} className="t-display font-display font-bold uppercase" />
          <MethodDiagram steps={howIWork} />
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <SectionRule />
        <div className="wrap py-24 sm:py-32">
          <BlurReveal id="skills-heading" as="h2" text={sections.skills} className="t-display font-display font-bold uppercase" />
          <Legend tiers={skillTiers} />
        </div>
      </section>

      <section aria-label={about.signOff.label}>
        <SectionRule />
        <div className="wrap py-24 sm:py-32">
          <SignOff sheet={`${workPage.sheetWord} ${sheet}`} />
        </div>
      </section>
    </>
  );
}
