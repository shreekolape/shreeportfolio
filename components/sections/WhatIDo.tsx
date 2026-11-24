import { home } from "@/content/home";
import { site } from "@/content/site";
import { SectionRule } from "@/components/grid/SectionRule";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { BlurReveal } from "@/components/type/BlurReveal";
import { Chip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";

/**
 * Numbered rows on the columns (The Dial replaces this in Phase 6). Row 10
 * (AI Agents) is a "Coming soon" preview: dimmed, not clickable.
 */
export function WhatIDo() {
  const { heading, comingSoon, rows } = home.whatIDo;

  return (
    <section aria-labelledby="what-i-do-heading">
      <SectionRule />
      <div className="wrap py-24 sm:py-36">
        <BlurReveal id="what-i-do-heading" as="h2" text={heading} className="t-display font-display font-bold uppercase" />

        <ul className="mt-14 border-t border-line">
          {rows.map((row, i) => {
            const rowClass = "group sheet items-start gap-y-5 py-8";
            const content = (
              <>
                <span aria-hidden="true" className="t-mono hidden pt-2 text-muted lg:col-span-1 lg:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <MediaFrame
                  media={row.mockup}
                  aspect="16 / 9"
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 50vw"
                  className="col-span-2"
                />
                <div className="col-span-full md:col-span-6 lg:col-span-4">
                  <h3 className="t-h3 font-display font-bold">{row.title}</h3>
                  {row.comingSoon && <Chip variant="status" label={comingSoon} className="mt-3" />}
                </div>
                <div className="col-span-full lg:col-span-5">
                  <p className="t-small text-muted">{row.body}</p>
                  {row.proof && <Chip variant="link" label={row.proof.label} className="mt-4" />}
                </div>
              </>
            );

            return (
              <li key={row.title} data-reveal="" className="border-b border-line">
                {row.proof && !row.comingSoon ? (
                  <TransitionLink href={row.proof.href} data-cursor={site.cursor.view} className={rowClass}>
                    {content}
                  </TransitionLink>
                ) : (
                  <div className={row.comingSoon ? `${rowClass} opacity-70` : rowClass}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
