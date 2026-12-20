import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
import { caseStudyLabels as L } from "@/content/labels";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { isLive, statusWord } from "@/lib/projectStatus";
import { projectSheet } from "@/lib/sheets";
import { typeset } from "@/lib/typography";
import { ApprovalStamp } from "@/components/case/ApprovalStamp";
import { Callouts } from "@/components/case/Callouts";
import { CalloutSync } from "@/components/case/CalloutSync";
import { DrawingFrame } from "@/components/case/DrawingFrame";
import { Schedule } from "@/components/case/Schedule";
import { SectionRule } from "@/components/grid/SectionRule";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Annotation } from "@/components/type/Annotation";
import { TextRise } from "@/components/type/TextRise";
import { DimensionLine } from "@/components/type/DimensionLine";
import { PageTitle } from "@/components/type/PageTitle";
import { Chip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { TypographicCover } from "@/components/ui/TypographicCover";
import Image from "next/image";
import { CutReveal } from "@/components/blade/CutReveal";

// Every case study is prerendered, and the page curtain covers the navigation:
// a streamed placeholder would never be seen.
export const instant = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.oneLiner, path: `/work/${project.slug}` });
}

/** One section of the sheet: its mono label in the first three columns, the content in the rest. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <SectionRule />
      <div className="wrap sheet section-y gap-y-6">
        <h2 className="t-mono col-span-full text-muted lg:col-span-3">{title}</h2>
        <div className="col-span-full min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

/** Case study, "Detail Drawing". */
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const cs = project.caseStudy;
  const next = getNextProject(project.slug);
  const status = statusWord(project);
  // "VIVIN · A custom B2B wholesale platform": the title is already set huge, so only the rest is the subhead.
  const subhead = cs.headline?.split(" · ").slice(1).join(" · ") || project.oneLiner;
  const cell = "flex flex-col gap-1.5 bg-card px-4 py-3.5";

  return (
    // Clipped sideways only: the approval stamp lands from larger than its size.
    <article className="overflow-x-clip">
      <CalloutSync>
        <div className="page-top wrap">
          <PageTitle title={project.title.replaceAll(" ", "\n")}>
            <Chip variant="status" live={isLive(project)} label={status} />
          </PageTitle>

          <div className="sheet mt-8 gap-y-4">
            <p className="t-mono col-span-full text-muted lg:col-span-3">
              {project.category}
              {project.label && <span className="mt-1 block">{project.label}</span>}
            </p>
            <p className="t-lead col-span-full md:col-span-7 lg:col-span-7">{typeset(subhead)}</p>
          </div>

          {cs.note && (
            <div className="sheet mt-10">
              <p className="t-small col-span-full border-l border-saffron bg-card px-5 py-4 text-ink lg:col-span-7 lg:col-start-4">{cs.note}</p>
            </div>
          )}

          {/* The hero image, cut open as it arrives. */}
          <figure className="mt-16">
            {project.cover.src ? (
              <>
                <DimensionLine label={L.heroDimensions} className="mb-4" />
                <DrawingFrame shared>
                  <CutReveal className="absolute inset-0">
                    <Image src={project.cover.src} alt={project.cover.alt} fill priority sizes="(min-width: 1504px) 1440px, 100vw" className="object-cover object-top" />
                  </CutReveal>
                  {cs.challenges && <Callouts challenges={cs.challenges} />}
                </DrawingFrame>
              </>
            ) : (
              <DrawingFrame>
                <TypographicCover title={project.title} subtitle={project.category} aspect="16 / 9" className="!rounded-none !border-0" />
              </DrawingFrame>
            )}
            <figcaption className="mt-4">
              <Annotation text={`${L.figure} 01 — ${project.title}`} />
            </figcaption>
          </figure>

          {/* The title block: client type, role, stack, status and links. */}
          <dl className="title-block mt-10">
            <div className={`${cell} lg:col-span-3`}>
              <dt className="t-mono text-muted">{L.type}</dt>
              <dd className="t-small">{cs.meta?.type ?? project.type}</dd>
            </div>
            <div className={`${cell} lg:col-span-4`}>
              <dt className="t-mono text-muted">{L.role}</dt>
              <dd className="t-small">{cs.meta?.role ?? project.role}</dd>
            </div>
            <div className={`${cell} lg:col-span-5`}>
              <dt className="t-mono text-muted">{L.status}</dt>
              <dd className="t-small">{project.status}</dd>
            </div>
            <div className={`${cell} lg:col-span-7`}>
              <dt className="t-mono text-muted">{L.stack}</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5 pt-1">
                  {(cs.meta?.stack ?? project.stack).map((item) => (
                    <li key={item}>
                      <Chip label={item} />
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className={`${cell} lg:col-span-5`}>
              <dt className="t-mono text-muted">{L.links}</dt>
              <dd className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-1">
                {project.liveUrl !== null && <Chip variant="link" href={project.liveUrl} label={`${L.liveSite} ↗`} />}
                {project.repoUrl && <Chip variant="link" href={project.repoUrl} label={`${L.repo} ↗`} />}
                {project.sourcePrivate && <span className="t-small text-muted">{L.privateSource}</span>}
                {project.liveUrl === null && !project.repoUrl && !project.sourcePrivate && <span className="t-small text-muted">—</span>}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-16 sm:mt-24">
          <Section title={L.overview}>
            <TextRise text={cs.overview} className="t-lead lg:pr-[25%]" />
          </Section>

          {cs.brief && (
            <Section title={L.brief}>
              <TextRise text={cs.brief} className="t-lead text-muted lg:pr-[25%]" />
            </Section>
          )}

          <Section title={cs.whatIDidHeading ?? L.whatIDid}>
            <Schedule items={cs.whatIDid} caption={cs.whatIDidHeading ?? L.whatIDid} />
          </Section>

          {cs.challenges && cs.challenges.length > 0 && (
            <Section title={L.challenges}>
              <ol className="grid gap-12">
                {cs.challenges.map((c, i) => (
                  <li key={c.title} id={`challenge-${i + 1}`} tabIndex={-1} data-callout={i + 1} className="challenge">
                    <span aria-hidden="true" className="challenge-numeral">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="t-h3 font-medium">{c.title}</h3>
                      <dl className="mt-6 grid gap-6 md:grid-cols-2 md:gap-[var(--gutter)]">
                        <div>
                          <dt className="t-mono text-accent">{L.challenge}</dt>
                          <dd className="mt-2 text-muted">{typeset(c.challenge)}</dd>
                        </div>
                        <div>
                          <dt className="t-mono text-accent">{L.approach}</dt>
                          <dd className="mt-2 text-muted">{typeset(c.approach)}</dd>
                        </div>
                      </dl>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {cs.learned && (
            <Section title={L.learned}>
              <p className="t-lead lg:pr-[25%]">{typeset(cs.learned)}</p>
            </Section>
          )}

          {project.gallery.length > 0 && (
            <section aria-labelledby="gallery-heading">
              <SectionRule />
              <div className="wrap section-y">
                <h2 id="gallery-heading" className="t-mono text-muted">
                  {L.gallery}
                </h2>
                <ul className="mt-14 grid gap-24">
                  {project.gallery.map((media, i) => (
                    <li key={media.src ?? media.label}>
                      <figure>
                        <DrawingFrame>
                          <CutReveal className="absolute inset-0">
                            <MediaFrame media={media} aspect="16 / 9" sizes="(min-width: 1504px) 1440px, 100vw" className="!rounded-none !border-0" />
                          </CutReveal>
                        </DrawingFrame>
                        <figcaption className="t-mono mt-4 text-muted">
                          {L.figure} {String(i + 2).padStart(2, "0")} — {media.alt}
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {cs.outcome && (
            <Section title={L.outcome}>
              <p className="t-lead lg:pr-[25%]">{typeset(cs.outcome)}</p>
              <div className="mt-10">
                <ApprovalStamp label={status} />
              </div>
            </Section>
          )}
        </div>
      </CalloutSync>

      <nav aria-label={L.nextNav}>
        <SectionRule />
        <TransitionLink href={`/work/${next.slug}`} data-cursor={site.cursor.view} className="next-sheet group">
          <span className="wrap section-y !pb-0 block">
            <span className="t-mono block text-muted">
              {next.title} · {next.category}
            </span>
            <span className="t-h2 mt-5 block font-medium">
              {L.continueTo} {projectSheet(next.slug)} →
            </span>
          </span>
          <span className="wrap mt-12 block">
            <span className="next-peek sheet">
              <span className="relative col-span-full block h-full md:col-span-6 md:col-start-2 lg:col-span-8 lg:col-start-3">
                {next.cover.src ? (
                  <Image src={next.cover.src} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover object-top" />
                ) : (
                  <TypographicCover title={next.title} subtitle={next.category} aspect="16 / 9" className="!rounded-none" />
                )}
              </span>
            </span>
          </span>
        </TransitionLink>
      </nav>
    </article>
  );
}
