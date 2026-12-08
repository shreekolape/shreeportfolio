import type { Viewport } from "next";
import { about } from "@/content/about";
import { site } from "@/content/site";
import { skillTiers } from "@/content/skills";
import { workPage } from "@/content/labels";
import { pageMetadata } from "@/lib/metadata";
import { pageInfo } from "@/lib/sheets";
import { HowRail } from "@/components/about/HowRail";
import { Journey } from "@/components/about/Journey";
import { Legend } from "@/components/about/Legend";
import { OffClock } from "@/components/about/OffClock";
import { SignOff } from "@/components/about/SignOff";
import { SitePhoto } from "@/components/about/SitePhoto";
import { EmberGlow } from "@/components/blade/EmberGlow";
import { SectionRule } from "@/components/grid/SectionRule";
import { LocationPill } from "@/components/layout/LocationPill";
import { TextRise } from "@/components/type/TextRise";
import { SectionHead } from "@/components/type/SectionHead";
import { PageTitle } from "@/components/type/PageTitle";
import { CtaLink } from "@/components/ui/CtaLink";

export const metadata = pageMetadata({ title: about.heading, description: site.pitch, path: "/about" });
/** The browser chrome matches the ink page. */
export const viewport: Viewport = { themeColor: "#161514", colorScheme: "light" };

/** About, "Engineer's Profile": the site's one ink page (`data-page-theme` sets the tokens). */
export default function AboutPage() {
  const { heading, line, intro, sections, howIWork, offClock, closing } = about;
  const sheet = pageInfo("/about").sheet;
  const [lead, second, ...rest] = intro.paragraphs;

  return (
    <div data-page-theme="ink">
      <div className="relative">
        <EmberGlow className="ember-page" />
        <div className="page-top wrap relative pb-24 sm:pb-32">
          <PageTitle title={heading} tone="ink">
            <LocationPill />
          </PageTitle>
          <p className="about-line mt-16 sm:mt-24">{line}</p>
        </div>
      </div>

      {/* Clipped sideways: the taped photo is rotated past the margins. */}
      <section aria-label={sections.intro} className="overflow-x-clip">
        <SectionRule />
        <div className="wrap sheet gap-y-14 section-y">
          <SitePhoto />
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <TextRise text={lead} className="t-lead" />
            <div className="mt-10 grid gap-6 text-muted">
              <TextRise text={second} />
              <div>
                <p className="t-mono">{intro.love.label}</p>
                <p className="mt-2 text-ink-2">{intro.love.text}</p>
              </div>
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
          <HowRail steps={howIWork} stepLabel={about.stepLabel} />
        </div>
      </section>

      <section aria-labelledby="skills-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="skills-heading" index="03" label={about.labels.skills} title={sections.skills} />
          <Legend tiers={skillTiers} />
        </div>
      </section>

      <section aria-labelledby="off-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="off-heading" index="04" label={about.labels.offClock} title={sections.offClock} />
          <OffClock rows={offClock} />
        </div>
      </section>

      <section aria-label={about.signOff.label}>
        <SectionRule />
        <div className="wrap section-y">
          <SignOff sheet={`${workPage.sheetWord} ${sheet}`} />
        </div>
      </section>

      <section aria-labelledby="closing-heading">
        <div className="wrap pb-28 sm:pb-36">
          <TextRise id="closing-heading" as="h2" text={closing.line} className="about-closing" />
          <div className="mt-8">
            <CtaLink href={closing.cta.href} label={closing.cta.label} />
          </div>
        </div>
      </section>
    </div>
  );
}
