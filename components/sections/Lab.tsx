"use client";

import { lab } from "@/content/lab";
import { site } from "@/content/site";
import { useFlood } from "@/hooks/useFlood";
import { countLabel } from "@/lib/countLabel";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { SectionHead } from "@/components/type/SectionHead";
import { Chip } from "@/components/ui/Chip";
import { BladeEdge } from "@/components/blade/BladeEdge";
import { EmberGlow } from "@/components/blade/EmberGlow";
import { CutReveal } from "@/components/blade/CutReveal";
import { LoopVideo } from "@/components/ui/LoopVideo";

/**
 * The Lab: three concept demos on black. Hovering, focusing or tapping a card
 * floods the whole section with that demo's palette.
 */
export function Lab() {
  const { flood, style } = useFlood();

  return (
    <section aria-labelledby="lab-heading" data-band="ink" className="lab band-guides relative" style={style}>
      <BladeEdge />
      <EmberGlow />
      <div className="wrap section-y relative">
        <SectionHead id="lab-heading" index="02" label={lab.label} title={lab.line} count={countLabel(lab.demos.length, lab.countWord)} intro={lab.intro} />
        <ul className="sheet mt-14 gap-y-4" onPointerLeave={() => flood(null)}>
          {lab.demos.map((demo) => (
            <li
              key={demo.slug}
              className="col-span-full lg:col-span-4"
              onPointerEnter={() => flood(demo.palettes)}
              onFocus={() => flood(demo.palettes)}
              onBlur={() => flood(null)}
            >
              <article>
                <TransitionLink href={`/lab/${demo.slug}`} data-cursor={site.cursor.view} className="lab-card group">
                  <CutReveal>
                    <LoopVideo src={demo.video} poster={demo.poster} label={`${demo.name}: ${lab.videoLabel}`} sizes="(min-width: 64rem) 30vw, 100vw" />
                  </CutReveal>
                  <div className="lab-card-body">
                    <p className="t-mono text-muted">{demo.industry}</p>
                    <h3 className="mt-2 text-[1.1875rem] font-semibold">{demo.name}</h3>
                    <p className="mt-1 text-ink-2">{demo.idea}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="text-link">{lab.viewConcept} →</span>
                      {demo.mobileReady && <Chip label={lab.mobileReady} className="ml-auto" />}
                    </div>
                  </div>
                </TransitionLink>
              </article>
            </li>
          ))}
        </ul>
        <TransitionLink href={lab.all.href} className="text-link mt-14 inline-flex">
          {lab.all.label} →
        </TransitionLink>
      </div>
    </section>
  );
}
