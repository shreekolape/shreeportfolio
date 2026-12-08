"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { giantFit } from "@/lib/fitText";
import { useGiantFit } from "@/hooks/useGiantFit";
import { useSweep } from "@/hooks/useSweep";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { AccentText } from "./AccentText";

export type GiantLabel = { label: string; href?: string };

/** The same moment the ember scrubs in (see EmberGlow). */
const SCRUB_QUERY = "(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * A home section's opening: one giant word (WORK, LAB, SERVICES) set edge to
 * edge across the content width as the section's <h2>, ink (or paper on an
 * ink band) fading down the letters, with the glint sweeping once as it
 * enters. Under it, a mono label row spread across the grid (each label a
 * link when it has one), then the old headline as a subheading and the
 * section's intro line. `emerge`: on an ink band with the ember, the word
 * rises out of the glow as the band scrolls in (desktop only).
 */
export function GiantHead({
  id,
  title,
  tone = "paper",
  labels,
  sub,
  intro,
  emerge = false,
}: {
  id: string;
  title: string;
  tone?: "paper" | "ink";
  labels: readonly GiantLabel[];
  /** `*word*` = the one serif italic word. */
  sub?: string;
  intro?: string;
  emerge?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { ink, lead, adv } = giantFit(title);
  useGiantFit(ref, { ink, adv });
  useSweep(ref);

  useGSAP(
    () => {
      const el = ref.current;
      const band = el?.closest("section");
      if (!emerge || !el || !band) return;
      const mm = gsap.matchMedia();
      mm.add(SCRUB_QUERY, () => {
        gsap.fromTo(
          el.querySelector("[data-wm]"),
          { yPercent: 30, opacity: 0 },
          { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 30%", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [emerge] },
  );

  return (
    <header className="giant-head">
      <div className="fit-box">
        <h2
          ref={ref}
          id={id}
          className={`giant-title ${tone === "ink" ? "wm-lines-ink" : "wm-lines-paper"}`}
          style={{ "--giant-em": ink, "--giant-lead": lead } as CSSProperties}
        >
          <span data-wm="" className="giant-word">
            {title}
          </span>
        </h2>
      </div>
      <ul className="giant-labels t-mono">
        {labels.map((l) => (
          <li key={l.label}>
            {l.href ? (
              <TransitionLink href={l.href} className="giant-label-link">
                {l.label}
              </TransitionLink>
            ) : (
              <span className="giant-label-text">{l.label}</span>
            )}
          </li>
        ))}
      </ul>
      {sub && (
        <p className="giant-sub">
          <AccentText text={sub} />
        </p>
      )}
      {intro && <p className="giant-intro">{intro}</p>}
    </header>
  );
}
