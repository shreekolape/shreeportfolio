// Typographic details applied at render time, so content files stay plain text.

const NBSP = " ";
const UNITS = "px|ms|s|kg|g|km|m|cm|mm|ft|sq|°|%|products|years|weeks|days|hours|minutes";

/**
 * Real quotes and apostrophes, plus non-breaking spaces between numbers and
 * their units ("2,000 products", "3 weeks"). Wording never changes.
 */
export function typeset(text: string): string {
  return (
    text
      // Apostrophes inside or ending words: it's, client's, '90s.
      .replace(/(\w)'(\w)/g, "$1’$2")
      .replace(/(\s|^)'(\d)/g, "$1’$2")
      .replace(/(\w)'(?=\s|$|[.,;:!?])/g, "$1’")
      // Double quotes: opening after start/space/bracket, closing otherwise.
      .replace(/(^|[\s([{])"/g, "$1“")
      .replace(/"/g, "”")
      // Single quotes used as quotes.
      .replace(/(^|[\s([{])'/g, "$1‘")
      .replace(/'/g, "’")
      // Keep numbers with their units on one line.
      .replace(new RegExp(`(\\d)\\s(?=(?:${UNITS})\\b)`, "g"), `$1${NBSP}`)
  );
}

/** Accent markup (`*word*`) removed, for aria-labels, metadata and plain contexts. */
export function stripAccents(text: string): string {
  return text.replace(/\*([^*]+)\*/g, "$1");
}

/** Splits accent markup into plain and accent runs. */
export function parseAccents(text: string): Array<{ text: string; accent: boolean }> {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.length > 2 && part.startsWith("*") && part.endsWith("*")
        ? { text: part.slice(1, -1), accent: true }
        : { text: part, accent: false },
    );
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The elements the type components may render as. A named union rather than
 * React's ElementType: React Three Fiber adds every three.js object to JSX's
 * intrinsic elements, which collapses ElementType's props to `never`.
 */
export type TextTag = "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "li" | "dt" | "dd" | "figcaption" | "blockquote";

/**
 * A callback ref for a type component's root. A plain RefObject<HTMLElement>
 * can't be handed to a union of tags (TextTag); a callback that accepts any
 * HTMLElement can.
 */
export function bindRef(ref: { current: HTMLElement | null }) {
  return (el: HTMLElement | null) => {
    ref.current = el;
  };
}
