import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { SectionRule } from "@/components/grid/SectionRule";
import { Reel } from "@/components/reel/Reel";
import { BlurReveal } from "@/components/type/BlurReveal";
import { Chip } from "@/components/ui/Chip";

/** Home: the featured projects on The Reel. */
export function SelectedWork() {
  const { heading, link } = home.selectedWork;

  return (
    <section aria-labelledby="selected-work-heading" className="overflow-hidden pb-24 sm:pb-36">
      <SectionRule />
      <div className="wrap pb-12 pt-24 sm:pt-36">
        <BlurReveal id="selected-work-heading" as="h2" text={heading} className="t-display font-display font-bold uppercase" />
      </div>
      <Reel projects={featuredProjects} label={heading} />
      <div className="wrap sheet mt-12">
        <div className="col-span-full lg:col-span-8 lg:col-start-3">
          <Chip variant="link" href={link.href} label={link.label} />
        </div>
      </div>
    </section>
  );
}
