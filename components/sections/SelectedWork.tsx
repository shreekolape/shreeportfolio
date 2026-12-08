import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { SectionHead } from "@/components/type/SectionHead";
import { SheetStack } from "@/components/work/SheetStack";
import { countLabel } from "@/lib/countLabel";
import { SmartLink } from "@/components/ui/SmartLink";

/** Home: the featured projects as a stack of drawing sheets. */
export function SelectedWork() {
  const { label, countWord, heading, intro, link } = home.selectedWork;

  return (
    <section id="work" aria-labelledby="selected-work-heading">
      <div className="wrap section-y">
        <SectionHead id="selected-work-heading" index="01" label={label} title={heading} count={countLabel(featuredProjects.length, countWord)} intro={intro} />
        <SheetStack projects={featuredProjects} />
        <SmartLink href={link.href} className="text-link mt-14 inline-flex">
          {link.label}
        </SmartLink>
      </div>
    </section>
  );
}
