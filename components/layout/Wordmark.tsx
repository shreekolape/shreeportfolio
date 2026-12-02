"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { useSweep } from "@/hooks/useSweep";

/**
 * The name, closing the page: Unbounded 800, edge to edge on one line (on
 * phones SHREE above KOLAPE), paper fading down the letters, between two
 * small mono lines ("Designed & built by" reads straight into it). Its glint
 * sweeps once as it enters, and again on hover.
 */
export function Wordmark({ tone = "ink" }: { tone?: "paper" | "ink" }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { madeBy, hours } = site.footer;
  useSweep(ref);

  return (
    <div>
      <p className="t-mono text-muted">{madeBy}</p>
      <div className="fit-box my-5 sm:my-7">
        <p ref={ref} className={`fit-text wordmark ${tone === "paper" ? "wm-lines-paper" : "wm-lines-ink"}`}>
          {site.name.split(" ").map((word, i) => (
            <span key={word}>
              {i > 0 && " "}
              <span data-wm="" className="wordmark-line">
                {word}
              </span>
            </span>
          ))}
        </p>
      </div>
      <p className="t-mono text-right text-muted">
        <span className="end-line">{hours}</span>
      </p>
    </div>
  );
}
