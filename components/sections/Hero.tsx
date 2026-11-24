import Image from "next/image";
import { home } from "@/content/home";
import { featuredProjects } from "@/content/projects";
import { AccentText } from "@/components/type/AccentText";
import { Annotation } from "@/components/type/Annotation";
import { DimensionLine } from "@/components/type/DimensionLine";
import { HeroName } from "@/components/hero/HeroName";
import { SlabNowShowing } from "@/components/hero/SlabNowShowing";
import { HeroReveal } from "./HeroReveal";

/**
 * Home hero, "The Slab": the giant name with a floating glass browser window
 * over it (the name refracts through the glass), the positioning line, and
 * blueprint annotations. Every word is server-rendered; the slab is extra
 * (see SlabStage, which mounts it into `data-slab-slot`).
 */
export function Hero() {
  const { name, line, smallLine, scrollHint, slab } = home.hero;

  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate overflow-hidden">
      <div className="wrap relative z-0 flex min-h-[100svh] flex-col justify-end pb-10 pt-[calc(var(--header-h)+3rem)] sm:pb-14">
        <HeroReveal>
          <p data-hero-fade="" className="t-mono text-muted">
            {smallLine}
          </p>

          <div className="hero-stage sheet mt-8 md:mt-16">
            <HeroName name={name} />

            {/* The slab's footprint, on the columns: the 3D slab is fitted to it, the still image fills it. */}
            <figure data-slab-box="" className="slab-box">
              <figcaption data-hero-fade="" className="slab-caption">
                <Annotation text={slab.figure} />
              </figcaption>
              <div className="slab-still">
                <Image src={slab.still.src} alt={slab.still.alt} fill priority sizes="(min-width: 768px) 40vw, 100vw" className="object-contain" />
              </div>
              <div data-hero-fade="" className="slab-dimension">
                <DimensionLine label={slab.width} />
                <SlabNowShowing prefix={slab.nowShowing} titles={featuredProjects.map((p) => p.title)} />
              </div>
            </figure>
          </div>

          <div className="sheet mt-16 md:mt-28">
            <p data-hero-fade="" className="t-lead col-span-full text-ink md:col-span-5">
              <AccentText text={line} live />
            </p>
          </div>
          <p data-hero-fade="" aria-hidden="true" className="t-mono mt-12 text-muted">
            <span className="inline-block [animation:hint-bob_2.4s_ease-in-out_infinite]">{scrollHint}</span>
          </p>
        </HeroReveal>
      </div>

      <div data-slab-slot="hero" aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" />
      <noscript>
        <style>{".slab-still{display:block}"}</style>
      </noscript>
    </section>
  );
}
