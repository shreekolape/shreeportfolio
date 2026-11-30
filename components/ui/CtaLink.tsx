import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Magnetic } from "./Magnetic";

/** Primary call to action: the vermilion button (with its glint on hover), slightly magnetic. */
export function CtaLink({ href, label, cursor, className = "" }: { href: string; label: string; cursor?: string; className?: string }) {
  return (
    <Magnetic strength={0.4}>
      <TransitionLink href={href} data-cursor={cursor} data-sound="" className={`cta ${className}`}>
        <span className="cta-label">{label}</span>
      </TransitionLink>
    </Magnetic>
  );
}
