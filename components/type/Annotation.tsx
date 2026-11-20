import { Scramble } from "./Scramble";
import type { TextTag } from "@/lib/typography";

/**
 * A blueprint annotation: mono, uppercase, tracked, like a label on a
 * drawing ("FIG. 01 — THE SLAB", "SHEET 03 / WORK"). Decodes in on entry
 * unless `scramble` is false.
 */
export function Annotation({
  text,
  as = "span",
  scramble = true,
  className,
}: {
  text: string;
  as?: TextTag;
  scramble?: boolean;
  className?: string;
}) {
  const classes = ["t-mono text-muted", className].filter(Boolean).join(" ");
  if (!scramble) {
    const Tag = as;
    return <Tag className={classes}>{text}</Tag>;
  }
  return <Scramble text={text} as={as} className={classes} />;
}
