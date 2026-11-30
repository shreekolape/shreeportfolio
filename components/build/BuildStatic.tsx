import { build } from "@/content/build";
import { home } from "@/content/home";
import { Chip } from "@/components/ui/Chip";
import { Stamp } from "@/components/ui/Stamp";
import { SectionHead } from "@/components/type/SectionHead";
import { countLabel } from "@/lib/countLabel";
import { BlocksFace, CodeTicker, Frame, LiveFace, NotesFace, WireFace } from "./faces";

/** The Build as four still panels: small screens, reduced motion, short windows and no JavaScript. */
export function BuildStatic() {
  const { label, countWord, heading, stages, stamp, cover, link, code } = build;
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
    <div className="wrap section-y">
      <SectionHead id="build-heading" index="01" label={label} title={heading} count={countLabel(stages.length, countWord)} />
      <ol className="sheet mt-14 gap-y-16">
        {stages.map((stage, i) => (
          <li key={stage.label} className="col-span-full md:col-span-4 lg:col-span-6">
            <div className="build-slab">
              <Frame url={home.hero.slab.url} />
              <div className="build-face">{faces[i]}</div>
            </div>
            <p className="t-mono mt-6 text-accent">
              {String(i + 1).padStart(2, "0")} {stage.label}
            </p>
            <h3 className="t-h3 mt-2 font-medium">{stage.title}</h3>
            <p className="t-small mt-2 text-muted">{stage.body}</p>
            {i === stages.length - 1 && (
              <Chip variant="link" href={link.href} label={link.label} className="mt-6" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
