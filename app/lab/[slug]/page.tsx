import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { getDemo, getNextDemo, lab, type LabDemo } from "@/content/lab";
import { caseStudyLabels as L, workPage } from "@/content/labels";
import { site } from "@/content/site";
import { countLabel } from "@/lib/countLabel";
import { pageMetadata } from "@/lib/metadata";
import { labSheet } from "@/lib/sheets";
import { DrawingFrame } from "@/components/case/DrawingFrame";
import { SectionRule } from "@/components/grid/SectionRule";
import { LabShotFrame } from "@/components/lab/LabShotFrame";
import { LiveDemoChip } from "@/components/lab/LiveDemoChip";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { BlurReveal } from "@/components/type/BlurReveal";
import { PageTitle } from "@/components/type/PageTitle";
import { SectionHead } from "@/components/type/SectionHead";
import { Chip } from "@/components/ui/Chip";
import { CtaLink } from "@/components/ui/CtaLink";
import { LoopVideo } from "@/components/ui/LoopVideo";

// Prerendered, and the page curtain covers the navigation: a streamed placeholder would never be seen.
export const instant = false;

export function generateStaticParams() {
  return lab.demos.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lab/[slug]">): Promise<Metadata> {
  const demo = getDemo((await params).slug);
  if (!demo) return {};
  return pageMetadata({
    title: `${demo.name} · ${lab.concept}`,
    description: `${demo.idea} ${demo.intro.split(". ")[0]}.`,
    path: `/lab/${demo.slug}`,
  });
}

/** Gallery columns: wide, then a smaller one set lower, then a wide one off the left edge. */
const GALLERY = ["lg:col-span-7", "lg:col-span-5 lg:mt-40", "lg:col-span-8 lg:col-start-3"];

/** Figures are numbered through the whole page: the hero is 01, then moments, owner tools and gallery. */
function figures(demo: LabDemo) {
  const shots = demo.moments.reduce((n, m) => n + m.shots.length, 0);
  return { moments: 2, owner: 2 + shots, gallery: 2 + shots + demo.ownerTools.length };
}

/** A concept page, on the blueprint, with its demo's accent used lightly. */
export default async function ConceptPage({ params }: PageProps<"/lab/[slug]">) {
  const demo = getDemo((await params).slug);
  if (!demo) notFound();

  // The hero poster is the largest thing on first paint: fetch it early.
  preload(demo.poster, { as: "image", fetchPriority: "high" });
  const t = lab.page;
  const next = getNextDemo(demo.slug);
  const fig = figures(demo);
  const [first, ...rest] = demo.name.split(" ");
  // Each moment's first figure number.
  const starts = demo.moments.map((_, i) => fig.moments + demo.moments.slice(0, i).reduce((n, m) => n + m.shots.length, 0));

  return (
    <article className="concept" style={{ "--concept": demo.accent } as CSSProperties}>
      <div className="page-top wrap">
        <PageTitle
          label={`${workPage.sheetWord} ${labSheet(demo.slug)} / ${lab.index.heading}`}
          title={demo.titleLines?.join("\n") ?? first}
          join={demo.titleLines ? "" : " "}
          rest={rest.join(" ")}
        >
          <Chip variant="status" label={lab.concept} />
        </PageTitle>

        <div className="sheet mt-12 gap-y-8">
          <p className="t-mono col-span-full text-muted lg:col-span-3">{demo.industry}</p>
          <div className="col-span-full lg:col-span-9">
            <p className="t-lead">
              <span className="concept-idea">{demo.idea}</span>
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {demo.mobileReady && (
                <li>
                  <Chip label={lab.mobileReady} />
                </li>
              )}
              {demo.stack.map((item) => (
                <li key={item}>
                  <Chip label={item} />
                </li>
              ))}
              <li>
                <LiveDemoChip demo={demo} />
              </li>
            </ul>
          </div>
        </div>

        <figure className="mt-20">
          <DrawingFrame>
            <LoopVideo src={demo.video} poster={demo.poster} label={`${demo.name}: ${lab.videoLabel}`} />
          </DrawingFrame>
          <figcaption className="t-mono mt-4 text-muted">
            {L.figure} 01 — {demo.name}
          </figcaption>
        </figure>
      </div>

      <section aria-labelledby="idea-heading" className="mt-[clamp(7rem,12vw,12rem)]">
        <SectionRule />
        <div className="wrap sheet section-y gap-y-6">
          <h2 id="idea-heading" className="t-mono col-span-full text-muted lg:col-span-3">
            {t.idea}
          </h2>
          <BlurReveal text={demo.intro} className="t-lead col-span-full lg:col-span-7" />
        </div>
      </section>

      <section aria-labelledby="moments-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead
            id="moments-heading"
            label={countLabel(t.moments.label, demo.moments.length, t.moment[demo.moments.length === 1 ? 0 : 1])}
            title={t.moments.heading}
          />
          <ol className="mt-24 grid gap-[clamp(6rem,10vw,10rem)]">
            {demo.moments.map((m, i) => (
              <li key={m.title} className="sheet items-center gap-y-8">
                <div className={`col-span-full grid gap-10 lg:col-span-8 ${i % 2 ? "lg:order-2 lg:col-start-5" : ""}`}>
                  {m.shots.map((shot, j) => (
                    <LabShotFrame key={shot.file} demo={demo} shot={shot} figure={starts[i] + j} sizes="(min-width: 1024px) 66vw, 100vw" />
                  ))}
                </div>
                <div className={`col-span-full lg:col-span-3 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-10"}`}>
                  <h3 className="t-h3 font-display font-bold">{m.title}</h3>
                  <p className="mt-4 text-muted">{m.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="owner-heading">
        <SectionRule />
        <div className="wrap section-y">
          <SectionHead id="owner-heading" label={t.owner.label} title={t.owner.heading} className="lg:pr-[25%]" />
          <ul className="mt-20">
            {demo.ownerTools.map((tool, i) => (
              <li key={tool.title} className="concept-row sheet items-start gap-y-8">
                <div className="col-span-full lg:col-span-4">
                  <h3 className="t-h3 font-display font-bold">{tool.title}</h3>
                  {tool.body && <p className="mt-4 text-muted">{tool.body}</p>}
                  <Chip
                    variant="status"
                    off
                    label={tool.phase ? `${t.comingSoon} · ${t.phase} ${tool.phase}` : t.comingSoon}
                    className="mt-6"
                  />
                </div>
                <div className="col-span-full lg:col-span-7 lg:col-start-6">
                  <LabShotFrame
                    demo={demo}
                    shot={{ file: tool.file, caption: tool.title }}
                    figure={fig.owner + i}
                    note={t.sample}
                    sizes="(min-width: 1024px) 58vw, 100vw"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {demo.gallery.length > 0 && (
        <section aria-labelledby="gallery-heading">
          <SectionRule />
          <div className="wrap section-y">
            <h2 id="gallery-heading" className="t-mono text-muted">
              {t.gallery}
            </h2>
            <ul className="sheet mt-16 items-start gap-y-20">
              {demo.gallery.map((shot, i) => (
                <li key={shot.file} className={`col-span-full ${demo.gallery.length === 1 ? "lg:col-span-9 lg:col-start-4" : GALLERY[i % GALLERY.length]}`}>
                  <LabShotFrame demo={demo} shot={shot} figure={fig.gallery + i} sizes="(min-width: 1024px) 66vw, 100vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="want-heading">
        <SectionRule />
        <div className="wrap section-y">
          <BlurReveal id="want-heading" as="h2" text={t.cta.heading} className="t-h2 font-display font-bold" />
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-6">
            <CtaLink href={t.cta.href} label={t.cta.label} cursor={site.cursor.sayHi} />
            <LiveDemoChip demo={demo} />
          </div>
        </div>
      </section>

      <nav aria-label={t.next}>
        <SectionRule />
        <TransitionLink href={`/lab/${next.slug}`} data-sound="" data-cursor={site.cursor.view} className="concept-next block">
          <span className="wrap section-y block">
            <span className="t-mono block text-muted">
              {labSheet(next.slug)} · {next.name}
            </span>
            <span className="concept-next-title mt-6 block font-display font-bold">
              <span className="concept-next-line">{t.next} →</span>
            </span>
          </span>
        </TransitionLink>
      </nav>
    </article>
  );
}
