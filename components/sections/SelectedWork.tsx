import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { SectionRule } from "@/components/grid/SectionRule";
import { Reel } from "@/components/reel/Reel";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";
import { Chip } from "@/components/ui/Chip";

/** Home: the featured projects on The Reel. */
export function SelectedWork() {
  const { label, countWord, heading, link } = home.selectedWork;

  return (
    <section aria-labelledby="selected-work-heading">
      <SectionRule />
      <div className="section-y">
        <div className="wrap pb-16">
          <SectionHead id="selected-work-heading" label={countLabel(label, featuredProjects.length, countWord)} title={heading} />
        </div>
        <Reel projects={featuredProjects} label={heading} />
        <div className="wrap sheet mt-16">
          <div className="col-span-full lg:col-span-8 lg:col-start-3">
            <Chip variant="link" href={link.href} label={link.label} />
          </div>
        </div>
      </div>
    </section>
  );
}
