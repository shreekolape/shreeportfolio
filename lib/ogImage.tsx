import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { fitEm } from "./fitText";
import { parseAccents } from "./typography";

export const ogSize = { width: 1200, height: 630 };

const PAPER = "#f3f0ea";
const INK = "#161514";
const TEXT_2 = "#4a4744";
const MUTED = "#8a8580";
const SAFFRON = "#c8661c";
/** The wordmark's ink, fading down the letters. */
const WORDMARK = "linear-gradient(180deg, #161514 0%, #161514 45%, #6f6a64 100%)";

/** The site's own faces, as TTF (the renderer can't read woff2). */
async function fonts() {
  const dir = path.join(process.cwd(), "assets", "og");
  const load = (file: string) => readFile(path.join(dir, file));
  const [display, mono, serif, body] = await Promise.all([
    load("Unbounded-ExtraBold.ttf"),
    load("GeistMono-Medium.ttf"),
    load("InstrumentSerif-Italic.ttf"),
    load("Geist-Regular.ttf"),
  ]);
  return [
    { name: "Unbounded", data: display, weight: 800 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 500 as const, style: "normal" as const },
    { name: "Instrument Serif", data: serif, weight: 400 as const, style: "italic" as const },
    { name: "Geist", data: body, weight: 400 as const, style: "normal" as const },
  ];
}

/** `*word*` becomes Instrument Serif Italic; every word is its own box so lines wrap. */
function Line({ text }: { text: string }) {
  const words = parseAccents(text).flatMap((part) =>
    part.text
      .split(" ")
      .filter(Boolean)
      .map((w) => ({ w, accent: part.accent })),
  );
  return (
    <div style={{ display: "flex", flexWrap: "wrap", fontSize: 34, lineHeight: 1.35, maxWidth: 1000, color: TEXT_2 }}>
      {words.map(({ w, accent }, i) => (
        <span
          key={i}
          style={
            accent
              ? { fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 38, color: INK, marginRight: 10 }
              : { fontFamily: "Geist", marginRight: 10 }
          }
        >
          {w}
        </span>
      ))}
    </div>
  );
}

/**
 * Shared Open Graph card in the Paper & Blade style: warm paper with faint
 * column guides, a mono label row, the title in giant Unbounded with the
 * wordmark's ink fade, a saffron rule, and a line whose `*accent*` words
 * are set in the serif.
 */
export async function renderOgImage({ kicker, title, subtitle, sheet }: { kicker: string; title: string; subtitle: string; sheet?: string }) {
  // Sized by the longest word: longer titles stack onto two lines instead of shrinking.
  const size = Math.min(168, Math.floor(1040 / Math.max(...title.split(" ").map(fitEm))));
  const mark = (style: Record<string, number>) => (
    <div style={{ position: "absolute", width: 14, height: 14, display: "flex", ...style }}>
      <div style={{ position: "absolute", left: 6.5, top: 0, width: 1, height: 14, background: MUTED }} />
      <div style={{ position: "absolute", top: 6.5, left: 0, width: 14, height: 1, background: MUTED }} />
    </div>
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          background: PAPER,
          backgroundImage: "linear-gradient(to right, rgba(22,21,20,0.06) 1px, transparent 1px)",
          backgroundSize: "100px 100%",
          color: INK,
          position: "relative",
        }}
      >
        {mark({ left: 33, top: 33 })}
        {mark({ right: 33, top: 33 })}
        {mark({ left: 33, bottom: 33 })}
        {mark({ right: 33, bottom: 33 })}
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 2, color: MUTED, textTransform: "uppercase" }}>
          <span>{kicker}</span>
          {sheet && <span>{sheet}</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Unbounded", fontWeight: 800, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.02em", textTransform: "uppercase", backgroundImage: WORDMARK, backgroundClip: "text", color: "transparent" }}>
            {title}
          </div>
          <div style={{ display: "flex", width: 72, height: 4, marginTop: 36, background: SAFFRON }} />
          <div style={{ display: "flex", marginTop: 28 }}>
            <Line text={subtitle} />
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}
