import { build } from "@/content/build";
import { home } from "@/content/home";
import { notes } from "@/content/notes";
import { Chip } from "@/components/ui/Chip";
import { Stamp } from "@/components/ui/Stamp";
import { MarkupNote } from "@/components/type/MarkupNote";
import { BlocksFace, CodeTicker, Frame, LiveFace, NotesFace, WireFace } from "./faces";

/** The Build as four still panels: small screens, reduced motion, short windows and no JavaScript. */
export function BuildStatic() {
  const { heading, stages, stamp, cover, link, code } = build;
  const faces = [
    <NotesFace key="notes" notes={build.notes} />,
    <WireFace key="wire" />,
    <div key="blocks" className="contents">
      <BlocksFace />
      <CodeTicker lines={code} />
    </div>,
    <div key="live" className="absolute inset-0">
      <LiveFace cover={cover} />
      <Stamp label={stamp} className="build-stamp" />
    </div>,
  ];

  return (
    <div className="wrap relative py-24 sm:py-36">
      <h2 id="build-heading" className="t-display font-display font-bold uppercase">
        {heading}
      </h2>
      <ol className="sheet mt-14 gap-y-16">
        {stages.map((stage, i) => (
          <li key={stage.label} className="col-span-full md:col-span-4 lg:col-span-6">
            <div className="build-slab">
              <Frame url={home.hero.slab.url} />
              <div className="build-face">{faces[i]}</div>
            </div>
            <p className="t-mono mt-6 text-neon">
              {String(i + 1).padStart(2, "0")} {stage.label}
            </p>
            <h3 className="t-h3 mt-2 font-display font-bold">{stage.title}</h3>
            <p className="t-small mt-2 text-muted">{stage.body}</p>
            {i === stages.length - 1 && (
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Chip variant="link" href={link.href} label={link.label} />
                {/* Wrapped under the chip (narrow columns), its arrow turns to point up at it. */}
                <MarkupNote note={notes.buildLive} className="max-xl:[&_svg]:rotate-[55deg]" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
