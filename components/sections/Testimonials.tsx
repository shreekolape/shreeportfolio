"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { clients, showTestimonials, testimonials, testimonialsCopy as copy } from "@/content/testimonials";
import { typeset } from "@/lib/typography";
import { CutReveal } from "@/components/blade/CutReveal";
import { SectionRule } from "@/components/grid/SectionRule";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { GiantHead } from "@/components/type/GiantHead";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Kind words": one client quote at a time under the giant title, with
 * previous/next buttons and a counter (arrow keys work while the controls
 * have focus). A new quote is cut open from the left with the chrome edge.
 * No autoplay. Then "In good company.": the client names (or logos) in one
 * static row, each linking to its case study.
 * Renders nothing at all until content/testimonials.ts switches it on and
 * holds at least one real quote.
 */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  if (!showTestimonials || testimonials.length === 0) return null;

  const total = testimonials.length;
  const t = testimonials[index];
  const go = (step: number) => setIndex((i) => (i + step + total) % total);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  };

  return (
    <section aria-labelledby="kind-words-heading" className="testimonials">
      <SectionRule />
      <div className="wrap section-y">
        <GiantHead id="kind-words-heading" title={copy.title} labels={clients.map((c) => ({ label: c.name, href: c.url }))} />

        <div className="quote-block">
          <div aria-live="polite">
            <CutReveal cue={index} className="cut-quote">
              <figure>
                <blockquote className="quote-text">
                  <p>{typeset(t.quote)}</p>
                </blockquote>
                <figcaption className="quote-by">
                  {t.avatar && <Image src={t.avatar} alt="" width={44} height={44} className="quote-avatar" />}
                  <span>
                    <span className="quote-name">
                      {t.project ? <TransitionLink href={`/work/${t.project}`}>{t.name}</TransitionLink> : t.name}
                    </span>
                    <span className="quote-role t-mono">
                      {t.role} · {t.company}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </CutReveal>
          </div>

          {total > 1 && (
            <div className="quote-controls" role="group" aria-label={copy.title} onKeyDown={onKeyDown}>
              <button type="button" className="quote-btn" aria-label={copy.prev} onClick={() => go(-1)}>
                <span aria-hidden="true">←</span>
              </button>
              <p className="t-mono quote-count">{copy.counter.replace("{n}", pad(index + 1)).replace("{total}", pad(total))}</p>
              <button type="button" className="quote-btn" aria-label={copy.next} onClick={() => go(1)}>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </div>

        <div className="company">
          <p className="company-title">{copy.strip}</p>
          <ul className="company-row">
            {clients.map((c) => {
              const face = c.logo ? <Image src={c.logo} alt={c.name} width={140} height={40} className="company-logo" /> : c.name;
              return (
                <li key={c.name}>
                  {c.url ? (
                    <TransitionLink href={c.url} className="company-item">
                      {face}
                    </TransitionLink>
                  ) : (
                    <span className="company-item">{face}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
