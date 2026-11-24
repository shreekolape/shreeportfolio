import Image from "next/image";
import type { Media } from "@/content/types";

/*
 * What's drawn on the slab's face at each stage. Presentational and static:
 * the pinned stage animates these elements, the static panels show them as
 * they are. All decorative except the notes and the screenshot's alt text.
 */

/** A generic storefront page, in the face's 160 × 90 units. */
const BLOCKS: ReadonlyArray<{ x: number; y: number; w: number; h: number; fill: string }> = [
  { x: 8, y: 6, w: 22, h: 5, fill: "var(--ink)" },
  { x: 92, y: 7, w: 14, h: 3, fill: "var(--muted)" },
  { x: 110, y: 7, w: 14, h: 3, fill: "var(--muted)" },
  { x: 130, y: 5.5, w: 22, h: 6, fill: "var(--neon)" },
  { x: 8, y: 18, w: 144, h: 30, fill: "var(--ink)" },
  { x: 8, y: 54, w: 33, h: 20, fill: "var(--muted)" },
  { x: 45, y: 54, w: 33, h: 20, fill: "var(--muted)" },
  { x: 82, y: 54, w: 33, h: 20, fill: "var(--muted)" },
  { x: 119, y: 54, w: 33, h: 20, fill: "var(--muted)" },
];
/** Lines of type, in the same units. */
const TYPE: ReadonlyArray<{ x: number; y: number; w: number; h: number; fill: string }> = [
  { x: 16, y: 25, w: 58, h: 5, fill: "var(--paper)" },
  { x: 16, y: 33, w: 40, h: 5, fill: "var(--paper)" },
  { x: 16, y: 41, w: 18, h: 3, fill: "var(--neon)" },
  ...[8, 45, 82, 119].flatMap((x) => [
    { x, y: 77, w: 24, h: 2.4, fill: "var(--ink)" },
    { x, y: 82, w: 14, h: 2.4, fill: "var(--neon)" },
  ]),
];

const rectPath = (b: { x: number; y: number; w: number; h: number }) => `M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}z`;

export function NotesFace({ notes }: { notes: readonly string[] }) {
  return (
    <ul className="build-notes">
      {notes.map((note) => (
        <li key={note} data-note="" className="build-note">
          {note}
        </li>
      ))}
    </ul>
  );
}

export function WireFace() {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 90" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="var(--ink)" strokeWidth="0.5" strokeLinecap="round">
        {BLOCKS.map((b, i) => (
          <path key={i} data-wire="" d={rectPath(b)} pathLength={1} />
        ))}
        {/* Crossed image boxes, as on any wireframe. */}
        {BLOCKS.slice(5).map((b, i) => (
          <path key={`x${i}`} data-wire="" d={`M${b.x} ${b.y}l${b.w} ${b.h}M${b.x + b.w} ${b.y}l${-b.w} ${b.h}`} pathLength={1} opacity="0.6" />
        ))}
        {TYPE.map((t, i) => (
          <path key={`t${i}`} data-wire="" d={`M${t.x} ${t.y + t.h / 2}h${t.w}`} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}

export function BlocksFace() {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 90" className="absolute inset-0 h-full w-full">
      {BLOCKS.map((b, i) => (
        <rect key={i} data-block="" x={b.x} y={b.y} width={b.w} height={b.h} fill={b.fill} />
      ))}
      {TYPE.map((t, i) => (
        <rect key={`t${i}`} data-type="" x={t.x} y={t.y} width={t.w} height={t.h} fill={t.fill} />
      ))}
    </svg>
  );
}

export function CodeTicker({ lines }: { lines: readonly string[] }) {
  return (
    <div aria-hidden="true" data-ticker="" className="build-ticker">
      <pre data-ticker-track="">{[...lines, ...lines, ...lines].join("\n")}</pre>
    </div>
  );
}

export function LiveFace({ cover }: { cover: Media }) {
  return cover.src ? (
    <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
  ) : null;
}

/** The browser window around a face, when the WebGL slab isn't drawing it. */
export function Frame({ url }: { url: string }) {
  return (
    <div aria-hidden="true" className="build-frame">
      <span className="build-frame-bar">
        <i />
        <i />
        <i />
        <span className="t-mono normal-case">{url}</span>
      </span>
    </div>
  );
}
