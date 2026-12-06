import Image from "next/image";
import type { LabDemo, LabShot } from "@/content/lab";
import { caseStudyLabels as L } from "@/content/labels";
import { DrawingFrame } from "@/components/case/DrawingFrame";
import { CutReveal } from "@/components/blade/CutReveal";

/** A framed concept screenshot with its mono figure caption. */
export function LabShotFrame({ demo, shot, figure, note, sizes }: { demo: LabDemo; shot: LabShot; figure: number; note?: string; sizes: string }) {
  return (
    <figure>
      <DrawingFrame aspect="1600 / 908">
        <CutReveal className="absolute inset-0">
          <Image
            src={`/lab/${demo.slug}/gallery/${shot.file}.webp`}
            alt={`${demo.name}, concept site: ${shot.caption}`}
            fill
            sizes={sizes}
            className="object-cover"
          />
        </CutReveal>
      </DrawingFrame>
      <figcaption className="t-mono mt-4 text-muted">
        {L.figure} {String(figure).padStart(2, "0")} — {shot.caption}
        {note && <> · {note}</>}
      </figcaption>
    </figure>
  );
}
