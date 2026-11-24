/**
 * The site's three handwritten notes (Kalam, in --markup), and no more. Each
 * arrow is measured from the note to its target, so it always points at it.
 */
export const notes = {
  /** The Reel, pointing at the cards. */
  reel: { text: "drag me" },
  /** About, pointing at the site photo. */
  thatsMe: { text: "that's me" },
  /** Footer, pointing at "Start a brief". */
  footerCta: { text: "say hi, I reply fast" },
} as const;
