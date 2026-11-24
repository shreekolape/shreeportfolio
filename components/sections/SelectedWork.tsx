import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import { SectionRule } from "@/components/grid/SectionRule";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { BlurReveal } from "@/components/type/BlurReveal";
import { Chip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";

/** Featured projects as rows on the columns (The Reel replaces this in Phase 5). */
export function SelectedWork() {
  const { heading, link } = home.selectedWork;

  return (
    <section aria-labelledby="selected-work-heading">
      <SectionRule />
      <div className="wrap py-24 sm:py-36">
        <BlurReveal id="selected-work-heading" as="h2" text={heading} className="t-display font-display font-bold uppercase" />

        <ul className="mt-14 border-t border-line">
          {featuredProjects.map((project, i) => (
            <li key={project.slug} data-reveal="" className="border-b border-line">
              <TransitionLink
                href={`/work/${project.slug}`}
                data-cursor={site.cursor.view}
                className="group sheet items-start gap-y-5 py-8"
              >
                <span aria-hidden="true" className="t-mono hidden pt-2 text-muted lg:col-span-1 lg:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <MediaFrame
                  media={project.previewMedia}
                  aspect="16 / 9"
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 50vw"
                  className="col-span-2"
                />
                <div className="col-span-full md:col-span-6 lg:col-span-4">
                  <h3 className="t-h3 font-display font-bold">{project.title}</h3>
                  <p className="t-mono mt-2 text-muted">
                    {project.category}
                    {project.label && <> · {project.label}</>}
                  </p>
                </div>
                <div className="col-span-full lg:col-span-5">
                  <p className="text-muted">{project.oneLiner}</p>
                  <ul aria-label="Stack" className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li key={item}>
                        <Chip label={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              </TransitionLink>
            </li>
          ))}
        </ul>

        <Chip variant="link" href={link.href} label={link.label} className="mt-10" />
      </div>
    </section>
  );
}
