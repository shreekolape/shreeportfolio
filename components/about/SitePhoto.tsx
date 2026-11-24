"use client";

import Image from "next/image";
import { useRef } from "react";
import { about } from "@/content/about";
import { notes } from "@/content/notes";
import { MarkupNote } from "@/components/type/MarkupNote";
import { Chip } from "@/components/ui/Chip";

/**
 * A "site photo" taped to the drawing. Until a real photo is set in the
 * content, it holds a line-drawn portrait silhouette (not a person's likeness).
 */
export function SitePhoto() {
  const { photo } = about;
  const frameRef = useRef<HTMLDivElement>(null);
  return (
    <figure className="col-span-full md:col-span-4 lg:col-span-4">
      <div className="site-photo-fit">
        <div ref={frameRef} className="site-photo">
          <span aria-hidden="true" className="tape tape-a" />
          <span aria-hidden="true" className="tape tape-b" />
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
            {photo.src ? (
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 33vw, 90vw" className="object-cover" />
            ) : (
              <>
                <Silhouette alt={photo.placeholderAlt} />
                <Chip variant="status" off label={photo.comingSoon} className="!absolute bottom-4 left-4" />
              </>
            )}
          </div>
        </div>
      </div>
      <figcaption className="mt-16 flex justify-center">
        <MarkupNote note={notes.thatsMe} targetRef={frameRef} />
      </figcaption>
    </figure>
  );
}

/** Blueprint line drawing: head and shoulders, glasses, hoodie. */
function Silhouette({ alt }: { alt: string }) {
  return (
    <svg role="img" aria-label={alt} viewBox="0 0 400 500" className="absolute inset-0 h-full w-full">
      <g stroke="var(--line)" strokeWidth="1">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={`v${i}`} d={`M${(i + 1) * 32} 0V500`} />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${(i + 1) * 32}H400`} />
        ))}
      </g>
      <g stroke="var(--line-strong)" strokeDasharray="5 6" strokeWidth="1">
        <path d="M200 20V480M60 190H340" />
      </g>
      <g fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* Hair and head */}
        <path d="M138 168C132 104 160 70 203 70c44 0 68 34 62 96" />
        <path d="M138 168c4-26 14-40 34-46 22 12 60 10 78-4 9 12 14 28 15 48" />
        <path d="M140 166c0 72 22 116 60 116s60-44 60-116" />
        <path d="M139 178c-12-4-16 8-13 22 2 12 8 20 17 18M261 178c12-4 16 8 13 22-2 12-8 20-17 18" />
        {/* Glasses */}
        <rect x="152" y="174" width="40" height="31" rx="12" />
        <rect x="208" y="174" width="40" height="31" rx="12" />
        <path d="M192 186c5-5 11-5 16 0M152 184l-13-4M248 184l13-4" />
        {/* Nose and mouth */}
        <path d="M200 200c-3 14-8 22-7 26 3 4 9 5 13 3M180 250c12 8 28 8 40 0" />
        {/* Neck, hood, shoulders, cords */}
        <path d="M176 274v26M224 274v26" />
        <path d="M150 262c-26 20-38 48-34 74 30-20 56-28 84-28s54 8 84 28c4-26-8-54-34-74" />
        <path d="M116 336c-50 20-80 60-90 164M284 336c50 20 80 60 90 164" />
        <path d="M150 326c10 40 30 62 50 68 20-6 40-28 50-68" />
        <path d="M176 384v66M224 384v60M170 450h12M218 444h12" />
        <path d="M92 440c6 20 8 40 8 60M308 440c-6 20-8 40-8 60" />
      </g>
    </svg>
  );
}
