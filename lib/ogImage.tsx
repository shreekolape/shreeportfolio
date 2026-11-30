import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { fitEm } from "./fitText";
import { parseAccents } from "./typography";

export const ogSize = { width: 1200, height: 630 };

const PAPER = "#0A2A8F";
const INK = "#F4F7FF";
const MUTED = "#A9B8F0";
const HOLO = "linear-gradient(100deg, #F4F7FF 0%, #BFF7FF 28%, #7DF9FF 46%, #E1D6FF 64%, #F4F7FF 82%)";

/** The site's own faces, as TTF (the renderer can't read woff2). */
async function fonts() {
  const dir = path.join(process.cwd(), "assets", "og");
  const load = (file: string) => readFile(path.join(dir, file));
  const [syne, mono, serif, body] = await Promise.all([
    load("Syne-ExtraBold.ttf"),
    load("JetBrainsMono-Medium.ttf"),
    load("InstrumentSerif-Italic.ttf"),
    load("InterTight-Regular.ttf"),
  ]);
  return [
    { name: "Syne", data: syne, weight: 800 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 500 as const, style: "normal" as const },
    { name: "Instrument Serif", data: serif, weight: 400 as const, style: "italic" as const },
    { name: "Inter Tight", data: body, weight: 400 as const, style: "normal" as const },
  ];
}

/** `*word*` becomes Instrument Serif Italic in chrome ice; every word is its own box so lines wrap. */
function Line({ text }: { text: string }) {
  const words = parseAccents(text).flatMap((part) =>
    part.text
      .split(" ")
      .filter(Boolean)
      .map((w) => ({ w, accent: part.accent })),
  );
  return (
    <div style={{ display: "flex", flexWrap: "wrap", fontSize: 34, lineHeight: 1.35, maxWidth: 1000, color: INK }}>
      {words.map(({ w, accent }, i) => (
        <span
          key={i}
          style={
            accent
              ? { fontFamily: "Instrument Serif", fontStyle: "italic", backgroundImage: HOLO, backgroundClip: "text", color: "transparent", marginRight: 10 }
              : { fontFamily: "Inter Tight", marginRight: 10 }
          }
        >
          {w}
        </span>
      ))}
    </div>
  );
}

/**
 * Shared Open Graph card in the Live Blueprint style: blueprint paper with
 * its grid, a mono sheet label, the title in giant Syne set to the width, and
 * a line whose `*accent*` words are chrome ice.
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
          backgroundImage:
            "linear-gradient(to right, rgba(244,247,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,247,255,0.06) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          color: INK,
          position: "relative",
        }}
      >
        {mark({ left: 33, top: 33 })}
        {mark({ right: 33, top: 33 })}
        {mark({ left: 33, bottom: 33 })}
        {mark({ right: 33, bottom: 33 })}
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 2, color: MUTED, textTransform: "uppercase" }}>
          <span>{kicker}</span>
          {sheet && <span>{sheet}</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Syne", fontWeight: 800, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.02em", textTransform: "uppercase" }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 36 }}>
            <Line text={subtitle} />
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}
