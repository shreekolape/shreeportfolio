import type { CSSProperties } from "react";

/**
 * A giant faint word behind a section (Syne 800, about 6% ink), spanning the
 * content width. Decorative. `em` is the word's measured width in em. At most
 * three on the home page. `refract`: the Slab's glass bends it.
 */
export function GhostWord({
  text,
  em,
  className = "",
  refract,
}: {
  text: string;
  em: number;
  className?: string;
  refract?: boolean;
}) {
  return (
    <div aria-hidden="true" className={`ghost-word ${className}`}>
      <div className="wrap">
        <div className="fit-box">
          <p
            data-refract={refract ? "" : undefined}
            className="fit-text"
            style={{ "--fit-em": em } as CSSProperties}
          >
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}
