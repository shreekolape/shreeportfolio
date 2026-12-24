"use client";

import { lab } from "@/content/lab";
import { site } from "@/content/site";
import { useFlood } from "@/hooks/useFlood";
import { labSheet } from "@/lib/sheets";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { Chip } from "@/components/ui/Chip";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { BladeEdge } from "@/components/blade/BladeEdge";
import { CutReveal } from "@/components/blade/CutReveal";

/**
 * The Lab index: three large concept cards, media on alternating sides. Like
 * the home Lab, hovering, focusing or tapping one floods the section with its
 * palette.
 */
export function LabIndex() {
  const { flood, style } = useFlood();

  return (
    <section aria-label={lab.heading} data-band="ink" className="lab lab-index band-guides" style={style}>
      <BladeEdge />
      <ul className="wrap section-y-joined grid gap-[clamp(6rem,11vw,11rem)]" onPointerLeave={() => flood(null)}>
        {lab.demos.map((demo, i) => (
          <li
            key={demo.slug}
            onPointerEnter={() => flood(demo.palettes)}
            onFocus={() => flood(demo.palettes)}
            onBlur={() => flood(null)}
          >
            <article>
              <TransitionLink href={`/lab/${demo.slug}`} data-cursor={site.cursor.view} className="sheet items-center gap-y-8">
                <div className={`col-span-full lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`}>
                  <CutReveal className="lab-index-media">
                    <LoopVideo src={demo.video} poster={demo.poster} label={`${demo.name}: ${lab.videoLabel}`} sizes="(min-width: 64rem) 55vw, 100vw" priority={i === 0} />
                  </CutReveal>
                </div>
                <div className={`col-span-full lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`}>
                  <p className="t-mono text-muted">
                    {labSheet(demo.slug)} · {demo.industry}
                  </p>
                  <h2 className="t-h2 mt-5 font-medium">{demo.name}</h2>
                  <p className="t-lead mt-5">{demo.idea}</p>
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {demo.mobileReady && (
                      <li>
                        <Chip label={lab.mobileReady} />
                      </li>
                    )}
                    {demo.stack.map((item) => (
                      <li key={item}>
                        <Chip label={item} />
                      </li>
                    ))}
                  </ul>
                  <Chip variant="status" label={lab.viewConcept} className="mt-8" />
                </div>
              </TransitionLink>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
