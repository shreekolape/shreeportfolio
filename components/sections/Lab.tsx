"use client";

import { lab } from "@/content/lab";
import { site } from "@/content/site";
import { useFlood } from "@/hooks/useFlood";
import { countLabel } from "@/lib/countLabel";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { SectionHead } from "@/components/type/SectionHead";
import { Chip } from "@/components/ui/Chip";
import { LoopVideo } from "@/components/ui/LoopVideo";

/**
 * The Lab: three concept demos on black. Hovering, focusing or tapping a card
 * floods the whole section with that demo's palette.
 */
export function Lab() {
  const { flood, style } = useFlood();

  return (
    <section aria-labelledby="lab-heading" className="lab relative overflow-hidden" style={style}>
      <div className="wrap section-y relative">
        <SectionHead id="lab-heading" label={countLabel(lab.label, lab.demos.length, lab.countWord)} title={lab.heading} />
        <div className="sheet mt-6">
          <p className="t-lead col-span-full md:col-span-6 lg:col-span-6">{lab.line}</p>
        </div>
        <ul className="sheet mt-16 gap-y-16" onPointerLeave={() => flood(null)}>
          {lab.demos.map((demo) => (
            <li
              key={demo.slug}
              className="col-span-full lg:col-span-4"
              onPointerEnter={() => flood(demo.palettes)}
              onFocus={() => flood(demo.palettes)}
              onBlur={() => flood(null)}
            >
              <article>
                <TransitionLink href={`/lab/${demo.slug}`} data-sound="" data-cursor={site.cursor.view} className="group block">
                  <LoopVideo src={demo.video} poster={demo.poster} label={`${demo.name}: ${lab.videoLabel}`} className="lab-cover" />
                  <p className="t-mono mt-6 text-muted">{demo.industry}</p>
                  <h3 className="t-h3 mt-2 font-display font-bold">{demo.name}</h3>
                  <p className="mt-3">{demo.idea}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Chip variant="status" label={lab.viewConcept} />
                    {demo.mobileReady && <Chip label={lab.mobileReady} />}
                  </div>
                </TransitionLink>
              </article>
            </li>
          ))}
        </ul>
        <Chip variant="link" href={lab.all.href} label={lab.all.label} className="mt-16" />
      </div>
    </section>
  );
}
