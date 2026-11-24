import { home } from "@/content/home";
import { SectionRule } from "@/components/grid/SectionRule";
import { Annotation } from "@/components/type/Annotation";
import { BlurReveal } from "@/components/type/BlurReveal";
import { Chip } from "@/components/ui/Chip";

/** Home: the short intro, blur to sharp, with a link to About. */
export function Intro() {
  const { annotation, text, link } = home.intro;

  return (
    <section aria-label="Intro">
      <SectionRule />
      <div className="wrap sheet gap-y-8 py-24 sm:py-36">
        <Annotation text={annotation} className="col-span-full lg:col-span-3" />
        <div className="col-span-full md:col-span-7 lg:col-span-7 lg:col-start-4">
          <BlurReveal text={text} className="t-lead" />
          <Chip variant="link" href={link.href} label={link.label} className="mt-10" />
        </div>
      </div>
    </section>
  );
}
