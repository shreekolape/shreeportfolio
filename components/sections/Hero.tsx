import { home } from "@/content/home";
import { HeroName } from "@/components/hero/HeroName";
import { Tagline } from "@/components/brand/Wordmark";
import { RoleScramble } from "@/components/hero/RoleScramble";
import { Slab } from "@/components/hero/Slab";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { HeroReveal } from "./HeroReveal";

/**
 * Home hero: the giant k.shree wordmark with the Slab hanging from its lower
 * right and the tagline under it on the left, then the role line ("I'm your" +
 * a scrambling word), the two-line intro, the primary button and the "See the
 * work" text link. Every word is server-rendered,
 * and the Slab's first screen paints with the page. The <h1> reads the full name from a visually hidden span.
 */
export function Hero() {
  const { heading, role, intro, primary, secondary, slab } = home.hero;
  const screens = slab.cycle.map((s) => ({ src: s.src, alt: s.alt, host: s.host, caption: s.concept ? `${s.title} · ${slab.concept}` : s.title }));

  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate">
      <div className="wrap relative flex min-h-[100svh] flex-col justify-center pb-12 pt-[calc(var(--header-h)+2rem)]">
        <HeroReveal>
          <div className="hero-stage sheet">
            <HeroName heading={heading} />
            <p data-hero-fade="" className="hero-tagline">
              <Tagline />
            </p>
            <div className="slab-box">
              <Slab screens={screens} nowShowing={slab.nowShowing} sheet={slab.sheet} />
            </div>
            <div className="hero-copy">
              <div data-hero-fade="">
                <RoleScramble lead={role.lead} words={role.words} still={role.still} spoken={role.spoken} />
              </div>
              <p data-hero-fade="" className="hero-intro-lead">
                {intro.lead}
              </p>
              <p data-hero-fade="" className="hero-intro-line">
                {intro.line}
              </p>
              <div data-hero-fade="" className="hero-actions">
                <TransitionLink href={primary.href} className="cta">
                  <span className="cta-label">{primary.label}</span>
                  <CtaArrow />
                </TransitionLink>
                <a href={secondary.href} className="cta-text">
                  <span className="cta-text-label">{secondary.label}</span>
                  <span aria-hidden="true" className="cta-text-arrow">
                    {secondary.arrow}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </HeroReveal>
      </div>
    </section>
  );
}
