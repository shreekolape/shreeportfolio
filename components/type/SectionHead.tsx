import { BlurReveal } from "./BlurReveal";

/**
 * Every section's heading, as an editorial split row under a hairline: a mono
 * label on the left (`01 / Work`, the number in vermilion), the heading in
 * Geist 500 on the right with one serif italic word (`*word*` in the text),
 * and an optional count at the far right. Never an eyebrow stacked on top.
 */
export function SectionHead({
  id,
  index,
  label,
  title,
  count,
  className = "",
}: {
  id: string;
  /** "01", "02" … the section's place on its page. */
  index: string;
  label: string;
  title: string;
  /** "04 projects": shown at the far right on desktop. */
  count?: string;
  className?: string;
}) {
  return (
    <div className={`section-head ${className}`}>
      <p className="section-head-label t-mono">
        <b>{index}</b> / {label}
      </p>
      <BlurReveal id={id} as="h2" text={title} className="t-h2" />
      {count && <p className="section-head-count t-mono max-lg:hidden">{count}</p>}
    </div>
  );
}
