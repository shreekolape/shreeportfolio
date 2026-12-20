"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BUSINESS_TYPES, STAGES, fit, type BusinessType, type FitAnswers, type Problem, type Stage, type TypeFit, type Want } from "@/content/fit";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { SmartLink } from "@/components/ui/SmartLink";

/** How long a reveal's height takes to open (CSS: .fit-reveal). */
const OPEN_MS = 500;

/**
 * Three questions, one after another, then a result tailored to the answers.
 * Q2 appears once Q1 is answered (its options depend on Q1, so changing Q1
 * clears it) and Q3 once Q2 is; each opens in place (height, then a rise and
 * a hairline drawing across). "Show how k.shree helps" reveals the result
 * with an image-cut wipe, moves focus to its heading and announces it.
 * "Continue to a quick call request" hands the type's suggested chips to the
 * call request and scrolls there. Reduced motion: everything appears at once.
 */
export function FitFinder({
  onChange,
  onContinue,
}: {
  /** The complete answers, or null while any is missing. */
  onChange?: (answers: FitAnswers | null) => void;
  /** The call request's chips to pre-select. */
  onContinue?: (wants: readonly Want[]) => void;
}) {
  const lenis = useLenis();
  const [type, setType] = useState<BusinessType | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [requested, setRequested] = useState(false);
  const cutRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const answers: FitAnswers | null = type && problem && stage ? { type, problem, stage } : null;
  const shown = requested && answers !== null;

  const update = (next: { type: BusinessType | null; problem: Problem | null; stage: Stage | null }) => {
    setType(next.type);
    setProblem(next.problem);
    setStage(next.stage);
    const done = next.type && next.problem && next.stage ? { type: next.type, problem: next.problem, stage: next.stage } : null;
    if (!done) setRequested(false);
    onChange?.(done);
  };

  // The result's wipe plays when it opens (its clip is CSS; this only arms and fires it).
  useEffect(() => {
    const el = cutRef.current;
    if (!el) return;
    if (!shown) {
      el.removeAttribute("data-in");
      return;
    }
    const id = requestAnimationFrame(() => el.setAttribute("data-in", ""));
    return () => cancelAnimationFrame(id);
  }, [shown]);

  const show = () => {
    if (!answers) return;
    setRequested(true);
    // Focus once the card has opened, so the browser scrolls to where it really is.
    window.setTimeout(() => headingRef.current?.focus(), prefersReducedMotion() ? 0 : OPEN_MS);
  };

  const toCall = () => {
    if (!answers) return;
    onContinue?.(fit.types[answers.type].preselect);
    const call = document.getElementById("call");
    if (!call) return;
    const margin = parseFloat(getComputedStyle(call).scrollMarginTop) || 0;
    const reduced = prefersReducedMotion();
    if (lenis && !reduced) lenis.scrollTo(call, { offset: -margin, duration: 1.1 });
    else window.scrollTo({ top: call.getBoundingClientRect().top + window.scrollY - margin, behavior: "auto" });
    // The call request's heading takes focus; preventScroll leaves the smooth scroll alone.
    call.querySelector<HTMLElement>("[data-call-focus]")?.focus({ preventScroll: true });
  };

  const t: TypeFit | null = answers ? fit.types[answers.type] : null;

  return (
    <section id="fit" aria-label={fit.label} className="fit">
      <Question n={1} text={fit.q1}>
        {BUSINESS_TYPES.map((id) => (
          <ChipRadio
            key={id}
            name="fit-type"
            value={id}
            label={fit.types[id].label}
            checked={type === id}
            onSelect={() => update({ type: id, problem: id === type ? problem : null, stage })}
          />
        ))}
      </Question>

      <Reveal open={type !== null}>
        <Question n={2} text={fit.q2}>
          {type &&
            fit.types[type].problems.map((label, i) => {
              const value = (i + 1) as Problem;
              return (
                <ChipRadio
                  key={`${type}-${value}`}
                  name="fit-problem"
                  value={String(value)}
                  label={label}
                  checked={problem === value}
                  onSelect={() => update({ type, problem: value, stage })}
                />
              );
            })}
        </Question>
      </Reveal>

      <Reveal open={problem !== null || stage !== null}>
        <Question n={3} text={fit.q3}>
          {STAGES.map((id) => (
            <ChipRadio
              key={id}
              name="fit-stage"
              value={id}
              label={fit.stages[id]}
              checked={stage === id}
              onSelect={() => update({ type, problem, stage: id })}
            />
          ))}
        </Question>
        <div className="fit-show">
          <button type="button" className="cta" disabled={!answers} onClick={show}>
            <span className="cta-label">{fit.show}</span>
            <CtaArrow />
          </button>
        </div>
      </Reveal>

      <Reveal open={shown}>
        <div ref={cutRef} data-armed="" className="cut fit-cut">
          <article aria-labelledby="fit-result-heading" className="fit-result">
            {["0% 0%", "100% 0%", "0% 100%", "100% 100%"].map((pos) => {
              const [left, top] = pos.split(" ");
              return <span key={pos} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />;
            })}
            {answers && t && (
              <>
                <h2 ref={headingRef} id="fit-result-heading" tabIndex={-1} className="fit-result-heading">
                  {t.heading}
                </h2>
                <p className="fit-result-opening">{fit.openings[answers.stage]}</p>

                <ol className="fit-benefits">
                  {t.benefits.map((benefit, i) => {
                    const mentioned = i + 1 === answers.problem;
                    return (
                      <li key={benefit} className="fit-benefit" data-mentioned={mentioned || undefined}>
                        <span className="fit-benefit-num t-mono">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          {mentioned && <p className="fit-mentioned t-mono">{fit.mentioned}</p>}
                          <p className="fit-benefit-text">{benefit}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                {t.extra && <p className="fit-extra">{t.extra}</p>}

                <div className="fit-build">
                  <p className="fit-sub">{fit.build}</p>
                  <ul className="flex flex-wrap gap-2">
                    {t.build.map((tag) => (
                      <li key={tag}>
                        <span className="chip chip-tag">{tag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="fit-examples">
                  {t.examples.length > 0 ? (
                    <>
                      <span className="fit-sub">{fit.example}</span>{" "}
                      {t.examples.map((ex, i) => (
                        <span key={ex.href}>
                          {i > 0 && " · "}
                          {ex.external ? (
                            <a href={ex.href} target="_blank" rel="noopener" className="text-link">
                              {ex.label}
                              <span aria-hidden="true"> ↗</span>
                            </a>
                          ) : (
                            <SmartLink href={ex.href} className="text-link">
                              {ex.label}
                            </SmartLink>
                          )}
                        </span>
                      ))}
                    </>
                  ) : (
                    t.noExample
                  )}
                </p>

                <div className="fit-continue">
                  <button type="button" className="cta" onClick={toCall}>
                    <span className="cta-label">{fit.continue.label}</span>
                    <CtaArrow down />
                  </button>
                  <p className="t-small text-muted">{fit.change}</p>
                </div>
              </>
            )}
          </article>
        </div>
      </Reveal>

      <p role="status" aria-live="polite" className="sr-only">
        {shown && answers && t ? `${t.heading}. ${fit.openings[answers.stage]}` : ""}
      </p>
    </section>
  );
}

/** One question: its number and text, then its chips as a radio group named by the text. */
function Question({ n, text, children }: { n: number; text: string; children: ReactNode }) {
  const id = `fit-q${n}`;
  return (
    <div className="fit-q">
      <p id={id} className="fit-q-text">
        <span aria-hidden="true" className="fit-q-num t-mono">
          {String(n).padStart(2, "0")}
        </span>
        {text}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="fit-chips">
        {children}
      </div>
    </div>
  );
}

/** Opens its content in place: the height grows (grid rows), then the content rises under a hairline that draws across. Closed: inert. */
function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className="fit-reveal" data-open={open || undefined} inert={!open}>
      <div className="fit-reveal-inner">
        <div className="fit-reveal-body">{children}</div>
      </div>
    </div>
  );
}
