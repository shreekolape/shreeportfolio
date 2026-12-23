import { home } from "@/content/home";
import { HeroName } from "@/components/hero/HeroName";
import { Tagline } from "@/components/brand/Wordmark";
import { RoleScramble } from "@/components/hero/RoleScramble";
import { Slab } from "@/components/hero/Slab";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { AvailabilityPill } from "@/components/ui/AvailabilityPill";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { HeroReveal } from "./HeroReveal";

/**
 * Home hero, in three zones:
 *  - the meta row (descriptor · place · year · availability pill) under the header;
 *  - the stage: the k.shree wordmark centred with the tagline locked under its
 *    left edge, and the Slab hanging over the lower part of "hree", its caption under it;
 *  - the bottom row: the role line, the question and the answer on the left, the
 *    button and "See the work" on the right.
 * Phones stack it all in one column (the Slab after the tagline). Every word is
 * server-rendered, and the Slab's first screen paints with the page. The <h1>
 * reads the full name from a visually hidden span.
 */
export function Hero() {
  const { heading, meta, role, intro, primary, secondary, slab } = home.hero;
  const screens = slab.cycle.map((s) => ({ src: s.src, alt: s.alt, host: s.host, caption: s.concept ? `${s.title} · ${slab.concept}` : s.title }));

  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate">
      <div className="wrap hero-inner relative">
        <HeroReveal className="hero-frame">
          <div data-hero-fade="" className="hero-meta t-mono">
            <span className="hero-meta-short">{meta.short}</span>
            <span className="hero-meta-wide">{meta.descriptor}</span>
            <span className="hero-meta-wide">{meta.place}</span>
            <span className="hero-meta-wide">{meta.year}</span>
            <AvailabilityPill className="hero-meta-pill" />
          </div>

          <div className="hero-stage">
            <div className="hero-mark">
              <HeroName heading={heading} />
              <p data-hero-fade="" className="hero-tagline">
                <Tagline />
              </p>
              <div className="slab-box">
                <Slab screens={screens} nowShowing={slab.nowShowing} sheet={slab.sheet} />
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <div className="hero-text">
              <div data-hero-fade="">
                <RoleScramble lead={role.lead} words={role.words} still={role.still} spoken={role.spoken} />
              </div>
              <p data-hero-fade="" className="hero-intro-lead">
                {intro.lead}
              </p>
              <p data-hero-fade="" className="hero-intro-line">
                {intro.line}
              </p>
            </div>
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
        </HeroReveal>
      </div>
    </section>
  );
}
