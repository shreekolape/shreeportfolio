import Image from "next/image";
import { home } from "@/content/home";
import { AccentText } from "@/components/type/AccentText";
import { Annotation } from "@/components/type/Annotation";
import { DimensionLine } from "@/components/type/DimensionLine";
import { HeroName } from "@/components/hero/HeroName";
import { SlabMount } from "@/components/hero/SlabMount";
import { HeroReveal } from "./HeroReveal";

/**
 * Home hero, "The Slab": the giant name with a floating glass browser window
 * over it (the name refracts through the glass), the positioning line, and
 * blueprint annotations. Every word is server-rendered; the slab is extra.
 */
export function Hero() {
  const { name, line, smallLine, scrollHint, slab } = home.hero;

  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate overflow-hidden">
      <div className="relative z-0 flex min-h-[100svh] flex-col justify-end px-4 pb-10 pt-[calc(var(--header-h)+3rem)] sm:px-8 sm:pb-14">
        <HeroReveal>
          <p data-hero-fade="" className="t-mono text-muted">
            {smallLine}
          </p>

          <div className="hero-stage relative mt-8 md:mt-16">
            <HeroName name={name} />

            {/* The slab's footprint: the 3D slab is fitted to it, the still image fills it. */}
            <figure data-slab-box="" className="slab-box">
              <figcaption data-hero-fade="" className="slab-caption">
                <Annotation text={slab.figure} />
              </figcaption>
              <div className="slab-still">
                <Image src={slab.still.src} alt={slab.still.alt} fill priority sizes="(min-width: 768px) 40vw, 100vw" className="object-contain" />
              </div>
              <div data-hero-fade="" className="slab-dimension">
                <DimensionLine label={slab.width} />
              </div>
            </figure>
          </div>

          <p data-hero-fade="" className="t-lead measure-lead mt-10 text-ink md:mt-24">
            <AccentText text={line} />
          </p>
          <p data-hero-fade="" aria-hidden="true" className="t-mono mt-12 text-muted">
            <span className="inline-block [animation:hint-bob_2.4s_ease-in-out_infinite]">{scrollHint}</span>
          </p>
        </HeroReveal>
      </div>

      <SlabMount url={slab.url} />
      <noscript>
        <style>{".slab-still{display:block}"}</style>
      </noscript>
    </section>
  );
}
