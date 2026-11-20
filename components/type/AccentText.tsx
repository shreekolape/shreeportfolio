import { Fragment } from "react";
import { parseAccents, typeset } from "@/lib/typography";

/**
 * Renders content text with accent markup: `*word*` becomes Instrument Serif
 * Italic with the live gradient (see `.accent-word`). Also applies real
 * quotes, apostrophes and non-breaking units. Use for every headline that
 * carries accent words, so the treatment lives in one place.
 */
export function AccentText({ text }: { text: string }) {
  return (
    <>
      {parseAccents(text).map((part, i) =>
        part.accent ? (
          <em key={i} className="accent-word">
            {typeset(part.text)}
          </em>
        ) : (
          <Fragment key={i}>{typeset(part.text)}</Fragment>
        ),
      )}
    </>
  );
}
