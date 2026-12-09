import { TransitionLink } from "@/components/transitions/TransitionLink";
import { CtaArrow } from "./CtaArrow";
import { Magnetic } from "./Magnetic";

/** Primary call to action: the sharp button with its vermilion arrow square (see .cta), slightly magnetic. */
export function CtaLink({ href, label, cursor, className = "" }: { href: string; label: string; cursor?: string; className?: string }) {
  return (
    <Magnetic strength={0.4}>
      <TransitionLink href={href} data-cursor={cursor} className={`cta ${className}`}>
        <span className="cta-label">{label}</span>
        <CtaArrow />
      </TransitionLink>
    </Magnetic>
  );
}
