import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { SectionRule } from "@/components/grid/SectionRule";
import { SectionHead } from "@/components/type/SectionHead";
import { Chip } from "@/components/ui/Chip";
import { SheetStack } from "@/components/work/SheetStack";
import { countLabel } from "@/lib/countLabel";

/** Home: the featured projects as a stack of drawing sheets. */
export function SelectedWork() {
  const { label, countWord, heading, link } = home.selectedWork;

  return (
    <section aria-labelledby="selected-work-heading">
      <SectionRule />
      <div className="wrap section-y">
        <SectionHead id="selected-work-heading" index="01" label={label} title={heading} count={countLabel(featuredProjects.length, countWord)} />
        <SheetStack projects={featuredProjects} />
        <Chip variant="link" href={link.href} label={link.label} className="mt-16" />
      </div>
    </section>
  );
}
