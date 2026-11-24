import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Magnetic } from "./Magnetic";

/** Primary call to action: a larger magnetic button with the chips' dot and type; chrome ice on hover. */
export function CtaLink({ href, label, cursor }: { href: string; label: string; cursor?: string }) {
  return (
    <Magnetic strength={0.4}>
      <TransitionLink href={href} data-cursor={cursor} data-sound="" className="cta">
        <span aria-hidden="true" className="cta-fill chrome-ice" />
        <span aria-hidden="true" className="chip-dot" />
        <span className="cta-label">{label}</span>
      </TransitionLink>
    </Magnetic>
  );
}
