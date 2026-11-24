// Handwritten markup notes (Kalam, in --markup), like a reviewer's pen on the
// drawing. At most one note per section. `arrow` is the direction of the
// hand-drawn arrow, if the note has one (it stands for the ← or → in the note:
// Kalam has no arrow characters).

export type MarkupArrow = "down" | "left" | "right";
export type MarkupNoteData = { text: string; arrow?: MarkupArrow };

export const notes = {
  /** The Reel's HUD. */
  reel: { text: "drag me", arrow: "right" },
  /** Work page, beside VIVIN. */
  startHere: { text: "start with this one", arrow: "left" },
  /** About: the site photo, and the intro's last line. */
  thatsMe: { text: "that's me", arrow: "left" },
  lateNight: { text: "yes, really, late at night.", arrow: "left" },
  /** The Build, final (LIVE) stage. */
  buildLive: { text: "this one's live", arrow: "left" },
  /** Footer CTA, beside the "Start a brief" button and pointing back at it. */
  footerCta: { text: "say hi, I reply fast", arrow: "left" },
} satisfies Record<string, MarkupNoteData>;
