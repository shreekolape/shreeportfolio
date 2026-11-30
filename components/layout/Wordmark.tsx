"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * The name, closing the page: solid, edge to edge on one line, fading from
 * ink into the paper (on phones, on two lines), between two small mono lines ("Designed & built by"
 * reads straight into it). It rises into view once.
 */
export function Wordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { madeBy, hours } = site.footer;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 28 },
        // It is near the end of the page, so its trigger has to be low enough to be reached.
        { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: el.parentElement, start: "top 96%", once: true } },
      );
    },
    { scope: ref },
  );

  return (
    <div>
      <p className="t-mono normal-case text-muted">{madeBy}</p>
      <div className="fit-box my-5 sm:my-7">
        {/* Two lines on phones: SHREE above KOLAPE. */}
        <p ref={ref} className="fit-text wordmark">
          {site.name.split(" ").map((word, i) => (
            <span key={word}>
              {i > 0 && " "}
              <span className="wordmark-line">{word}</span>
            </span>
          ))}
        </p>
      </div>
      <p className="t-mono text-right normal-case text-muted">
        <span className="end-line">{hours}</span>
      </p>
    </div>
  );
}
