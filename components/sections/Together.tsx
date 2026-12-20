import { home } from "@/content/home";
import { SectionHead } from "@/components/type/SectionHead";
import { SmartLink } from "@/components/ui/SmartLink";
import { TogetherGrid } from "./TogetherGrid";

/**
 * Home: "How We Work Together", right after the proof strip. The editorial
 * split heading, four short promises in a grid (four across on desktop, two by
 * two on tablets, stacked on phones), then one text link to the fit finder.
 */
export function Together() {
  const { index, label, heading, items, link } = home.together;
  return (
    <section aria-labelledby="together-heading" className="together">
      <div className="wrap together-y">
        <SectionHead id="together-heading" index={index} label={label} title={heading} />
        <TogetherGrid items={items} />
        <SmartLink href={link.href} className="text-link mt-12 inline-flex">
          {link.label}
        </SmartLink>
      </div>
    </section>
  );
}
