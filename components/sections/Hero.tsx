import { home } from "@/content/home";
import { AccentText } from "@/components/type/AccentText";
import { HeroName } from "@/components/hero/HeroName";
import { Slab } from "@/components/hero/Slab";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { HeroReveal } from "./HeroReveal";

/**
 * Home hero: the giant name with the Slab floating over it, then the role
 * line, a plain availability sentence and the two buttons. Every word is
 * server-rendered, and the Slab's first screen paints with the page.
 */
export function Hero() {
  const { name, line, availability, primary, secondary, slab } = home.hero;
  const screens = slab.cycle.map((s) => ({ src: s.src, alt: s.alt, host: s.host, caption: s.concept ? `${s.title} · ${slab.concept}` : s.title }));

  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate">
      <div className="wrap relative flex min-h-[100svh] flex-col justify-center pb-12 pt-[calc(var(--header-h)+2rem)]">
        <HeroReveal>
          <div className="hero-stage sheet">
            <HeroName name={name} />
            <div className="slab-box">
              <Slab screens={screens} nowShowing={slab.nowShowing} sheet={slab.sheet} />
            </div>
          </div>

          <div className="sheet hero-copy">
            <div className="col-span-full md:col-span-6 lg:col-span-5">
              <p data-hero-fade="" className="hero-line">
                <AccentText text={line} />
              </p>
              <p data-hero-fade="" className="mt-4 text-ink-2">
                {availability}
              </p>
              <div data-hero-fade="" className="mt-8 flex flex-wrap gap-3">
                <TransitionLink href={primary.href} data-sound="" className="cta">
                  <span className="cta-label">{primary.label}</span>
                </TransitionLink>
                <a href={secondary.href} className="btn-line">
                  {secondary.label}
                </a>
              </div>
            </div>
          </div>
        </HeroReveal>
      </div>
    </section>
  );
}
