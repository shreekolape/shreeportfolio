"use client";

import type { CSSProperties, PointerEvent } from "react";
import { DimensionLine } from "@/components/type/DimensionLine";
import { DrawingFrame } from "@/components/case/DrawingFrame";
import { fitEm } from "@/lib/fitText";

/** An empty drawing measuring nothing. Moving the Lens over it reveals the code drawn on the sheet. */
export function BlankSheet({ code, dimensions }: { code: string; dimensions: string }) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lens-x", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--lens-y", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  return (
    <div className="mt-16">
      <DimensionLine label={dimensions} className="mb-4" />
      <DrawingFrame aspect="21 / 9">
        <div aria-hidden="true" onPointerMove={onMove} className="blank-sheet">
          <div className="blank-code">
            <div className="fit-box w-full">
              <p className="fit-text chrome-ice-text text-center" style={{ "--fit-em": fitEm(code) * 1.25 } as CSSProperties}>
                {code}
              </p>
            </div>
          </div>
          <span className="lens-ring blank-ring chrome-ice" />
        </div>
      </DrawingFrame>
    </div>
  );
}
