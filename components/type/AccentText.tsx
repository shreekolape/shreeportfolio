import { Fragment } from "react";
import { parseAccents, typeset } from "@/lib/typography";

/**
 * Renders content text with accent markup: `*word*` becomes Instrument Serif
 * Italic. `live` adds chrome ice, which is only for the hero line and the
 * footer call to action. Also applies real
 * quotes, apostrophes and non-breaking units. Use for every headline that
 * carries accent words, so the treatment lives in one place.
 */
export function AccentText({ text, live }: { text: string; live?: boolean }) {
  return (
    <>
      {parseAccents(text).map((part, i) =>
        part.accent ? (
          <em key={i} className={live ? "accent-word accent-live" : "accent-word"}>
            {typeset(part.text)}
          </em>
        ) : (
          <Fragment key={i}>{typeset(part.text)}</Fragment>
        ),
      )}
    </>
  );
}
