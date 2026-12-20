import type { CSSProperties } from "react";
import { site } from "@/content/site";

/**
 * Where the wordmark sits, which sets its colours. The full stop is always solid:
 * saffron on paper, the brighter saffron on ink.
 * - `paper` / `ink`: solid letters for that background (ink letters on paper, paper letters on ink).
 * - `gradient-paper` / `gradient-ink`: letters fading down, like the hero's big type, glint-ready.
 * - `auto`: letters in the current text colour, the full stop in the current accent (the header,
 *   whose capsule turns from dark to light as it crosses ink bands).
 */
export type WordmarkTone = "paper" | "ink" | "gradient-paper" | "gradient-ink" | "auto";

const LETTERS: Record<WordmarkTone, string> = {
  paper: "",
  ink: "",
  "gradient-paper": "wordmark-paper",
  "gradient-ink": "wordmark-ink",
  auto: "",
};

/**
 * "k.shree": Fraunces 600, lowercase, tracked -0.03em, the full stop in saffron.
 * Read as one image named "k.shree"; with `decorative`, hidden (when a heading
 * nearby already says it).
 */
export function Wordmark({
  size,
  tone = "auto",
  decorative = false,
  className = "",
}: {
  /** A CSS font size (a number is px). Omit to inherit. */
  size?: number | string;
  tone?: WordmarkTone;
  decorative?: boolean;
  className?: string;
}) {
  const style: CSSProperties | undefined = size === undefined ? undefined : { fontSize: size };
  const gradient = tone.startsWith("gradient");
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : site.brand.name}
      aria-hidden={decorative || undefined}
      data-tone={tone}
      className={`brand-wm ${className}`}
      style={style}
    >
      <span aria-hidden="true" data-wm={gradient ? "" : undefined} className={LETTERS[tone]}>
        k<span className="brand-dot">.</span>shree
      </span>
    </span>
  );
}

/** "Ideas Engineered Better." in Fraunces italic, its final full stop in the accent. */
export function Tagline({ className = "" }: { className?: string }) {
  const text = site.brand.tagline;
  const stop = text.endsWith(".");
  return (
    <span className={`brand-tagline ${className}`}>
      {stop ? text.slice(0, -1) : text}
      {stop && <span className="brand-dot">.</span>}
    </span>
  );
}
