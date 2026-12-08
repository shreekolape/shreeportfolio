import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { GiantHead } from "@/components/type/GiantHead";
import { SheetStack } from "@/components/work/SheetStack";
import { SmartLink } from "@/components/ui/SmartLink";

/** Home: the featured projects as a stack of drawing sheets. */
export function SelectedWork() {
  const { title, heading, intro, link } = home.selectedWork;

  return (
    <section id="work" aria-labelledby="selected-work-heading">
      <div className="wrap section-y">
        <GiantHead
          id="selected-work-heading"
          title={title}
          labels={featuredProjects.map((p) => ({ label: p.title, href: `/work/${p.slug}` }))}
          sub={heading}
          intro={intro}
        />
        <SheetStack projects={featuredProjects} />
        <SmartLink href={link.href} className="text-link mt-14 inline-flex">
          {link.label}
        </SmartLink>
      </div>
    </section>
  );
}
