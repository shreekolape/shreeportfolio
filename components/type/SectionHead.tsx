import { Annotation } from "./Annotation";
import { BlurReveal } from "./BlurReveal";

/**
 * Every section's heading: a mono label, then a calm mixed-case heading in
 * Syne 700 at --t-h2. (Giant type is for the hero, page titles and the footer
 * call to action only.)
 */
export function SectionHead({ id, label, title, className = "" }: { id: string; label: string; title: string; className?: string }) {
  return (
    <div className={className}>
      <Annotation as="p" text={label} />
      <BlurReveal id={id} as="h2" text={title} className="t-h2 mt-5 font-display font-bold" />
    </div>
  );
}
