import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Magnetic } from "./Magnetic";

/** Primary call to action: a larger magnetic button with the chips' dot and type; fills with ink on hover. */
export function CtaLink({ href, label, cursor, className = "" }: { href: string; label: string; cursor?: string; className?: string }) {
  return (
    <Magnetic strength={0.4}>
      <TransitionLink href={href} data-cursor={cursor} data-sound="" className={`cta ${className}`}>
        <span aria-hidden="true" className="cta-fill" />
        <span aria-hidden="true" className="chip-dot" />
        <span className="cta-label">{label}</span>
      </TransitionLink>
    </Magnetic>
  );
}
