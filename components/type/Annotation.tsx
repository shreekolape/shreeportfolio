import { Scramble } from "./Scramble";
import type { TextTag } from "@/lib/typography";

/**
 * A blueprint annotation: mono, uppercase, tracked, like a label on a
 * drawing ("SHEET 02.1"). Static unless `scramble` is set.
 */
export function Annotation({
  text,
  as = "span",
  scramble = false,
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
