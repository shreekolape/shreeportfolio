"use client";

import { useRef, useState, type ReactNode } from "react";
import { about } from "@/content/about";
import { contact } from "@/content/contact";
import { home } from "@/content/home";
import { notes } from "@/content/notes";
import { site } from "@/content/site";
import { typeset } from "@/lib/typography";
import { AccentText } from "@/components/type/AccentText";
import { AnnotatedStatement } from "@/components/type/AnnotatedStatement";
import { Annotation } from "@/components/type/Annotation";
import { AssembleText } from "@/components/type/AssembleText";
import { BlurReveal } from "@/components/type/BlurReveal";
import { Chip } from "@/components/ui/Chip";
import { CtaLink } from "@/components/ui/CtaLink";
import { DimensionLine } from "@/components/type/DimensionLine";
import { LineReveal } from "@/components/type/LineReveal";
import { MarkupNote } from "@/components/type/MarkupNote";
import { OutlineFill } from "@/components/type/OutlineFill";
import { Scramble } from "@/components/type/Scramble";
import { TrackingBreath } from "@/components/type/TrackingBreath";

// Dev tool UI labels live here (not in /content): this page never ships.

const colours: Array<{ name: string; value: string; note: string }> = [
  { name: "--paper", value: "#0A2A8F", note: "Page background" },
  { name: "--paper-deep", value: "#061A5C", note: "Edges, footer, deep panels" },
  { name: "--ink", value: "#F4F7FF", note: "Text, primary lines" },
  { name: "--muted", value: "#A9B8F0", note: "Secondary text, annotations" },
  { name: "--line", value: "rgba(244,247,255,0.12)", note: "Hairlines and dividers (grid: 0.035 minor, 0.07 major)" },
  { name: "--line-strong", value: "rgba(244,247,255,0.55)", note: "Wireframes, dimension lines" },
  { name: "--neon", value: "#5CF2FF", note: "Being drawn right now" },
  { name: "--lab", value: "#07080F", note: "The Lab only" },
  { name: "--markup", value: "#FF7A59", note: "Handwritten markup notes only" },
];

const scale: Array<{ token: string; spec: string; className: string; sample: ReactNode; wide?: boolean }> = [
  { token: "--t-hero", spec: "clamp(3rem, 13vw, 12.5rem) · 0.84 · −0.045em", className: "t-hero font-display font-extrabold uppercase", sample: "Shree", wide: true },
  { token: "--t-display", spec: "clamp(2.75rem, 8vw, 7rem) · 0.9 · −0.035em", className: "t-display font-display font-bold uppercase", sample: "Selected Work" },
  { token: "--t-h2", spec: "clamp(1.875rem, 4vw, 3.5rem) · 1.0 · −0.025em", className: "t-h2 font-display font-bold", sample: "VIVIN · A custom B2B wholesale platform" },
  { token: "--t-h3", spec: "clamp(1.375rem, 2.2vw, 2rem) · 1.15 · −0.015em", className: "t-h3 font-display font-bold", sample: home.whatIDo.rows[0].title },
  { token: "--t-lead", spec: "clamp(1.125rem, 1.6vw, 1.5rem) · 1.4 · −0.01em", className: "t-lead measure-lead", sample: <AccentText text={home.hero.line} /> },
  { token: "--t-body", spec: "1.0625rem · 1.65 · 0", className: "t-body measure", sample: typeset(about.intro.paragraphs[1]) },
  { token: "--t-small", spec: "0.9375rem · 1.55 · 0", className: "t-small measure text-muted", sample: typeset(home.whatIDo.rows[0].body) },
  { token: "--t-mono", spec: "0.75rem · 1.4 · +0.1em", className: "t-mono text-muted", sample: "FIG. 01 — THE SLAB" },
];

function Sheet({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line-strong py-16 sm:py-24">
      <div className="mb-10 flex items-baseline gap-4">
        <Annotation text={`SHEET ${index}`} className="shrink-0 whitespace-nowrap text-neon" />
        <h2 className="t-h3 font-display font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Replay({ label, children }: { label: string; children: (key: number) => ReactNode }) {
  const [key, setKey] = useState(0);
  return (
    <div className="border-t border-line py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <span className="t-mono text-muted">{label}</span>
        <button
          type="button"
          onClick={() => setKey((k) => k + 1)}
          className="t-mono min-h-11 shrink-0 whitespace-nowrap rounded-full border border-line-strong px-4 text-ink transition-colors hover:border-neon hover:text-neon"
        >
          Replay ↺
        </button>
      </div>
      {children(key)}
    </div>
  );
}

function NoteSamples() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const c = useRef<HTMLDivElement>(null);
  return (
    <div className="sheet gap-y-24">
      <div className="col-span-full flex items-center gap-28 lg:col-span-6">
        <div ref={a} className="border border-line-strong p-6 t-mono">Target</div>
        <MarkupNote note={notes.footerCta} targetRef={a} />
      </div>
      <div className="col-span-full flex flex-col items-center gap-16 lg:col-span-3">
        <div ref={b} className="border border-line-strong p-6 t-mono">Target</div>
        <MarkupNote note={notes.thatsMe} targetRef={b} />
      </div>
      <div className="col-span-full flex flex-col items-start gap-16 lg:col-span-3">
        <div ref={c} className="w-full border border-line-strong p-10 t-mono">Target</div>
        <MarkupNote note={notes.reel} targetRef={c} className="self-end" />
      </div>
    </div>
  );
}

export function TypeSpecimen() {
  return (
    <main className="wrap py-16 sm:py-24">
      <header className="pb-16">
        <Annotation text="SHEET 00 / TYPE · DEV ONLY" className="text-neon" />
        <h1 className="t-display mt-6 font-display font-bold uppercase">
          Live <AccentText text="*Blueprint*" />
        </h1>
        <p className="t-lead measure-lead mt-6 text-muted">Type specimen: families, scale, accent words, annotations and motion.</p>
      </header>

      <Sheet index="01" title="Colour tokens">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {colours.map((c) => (
            <li key={c.name}>
              <span className="block h-16 rounded border border-line" style={{ background: c.value }} />
              <span className="t-mono mt-3 block text-ink normal-case">{c.name}</span>
              <span className="t-mono block text-muted">{c.value}</span>
              <span className="t-small mt-1 block text-muted">{c.note}</span>
            </li>
          ))}
          <li className="sm:col-span-2 lg:col-span-3">
            <span className="chrome-ice block h-16 rounded" />
            <span className="t-mono mt-3 block text-ink normal-case">--holo · chrome ice</span>
            <span className="t-mono block text-muted normal-case">100deg · #F4F7FF #BFF7FF #7DF9FF #E1D6FF #F4F7FF · 220% · 7s sheen</span>
            <span className="t-small mt-1 block text-muted">Only the hero’s accent words, the footer’s “live”, LIVE status chips and the Lens ring.</span>
          </li>
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-8">
          <Annotation text="LIVE LAYER PREVIEWS" scramble={false} />
          <Chip variant="status" live label="Live" />
          <CtaLink href="/contact" label={site.footer.cta.label} />
        </div>
      </Sheet>

      <Sheet index="02" title="Families">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="border-t border-line pt-6">
            <Annotation text="DISPLAY · SYNE 400–800" scramble={false} />
            <div className="mt-4 grid gap-1 font-display uppercase">
              {[400, 500, 600, 700, 800].map((w) => (
                <span key={w} className="t-h3" style={{ fontWeight: w }}>
                  Shree Kolape <span className="t-mono text-muted">{w}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="border-t border-line pt-6">
            <Annotation text="ACCENT · INSTRUMENT SERIF ITALIC" scramble={false} />
            <p className="t-display mt-4 font-display font-bold">
              <AccentText text="*live* *systems* *real*" />
            </p>
            <p className="t-small mt-4 text-muted">Static 400 italic only (no variable version exists). Synthesis is off, so it never turns faux bold inside Syne 800.</p>
          </div>
          <div className="border-t border-line pt-6">
            <Annotation text="BODY · INTER TIGHT 400 / 500 / 600" scramble={false} />
            <p className="t-body mt-4">{typeset(about.intro.paragraphs[0])}</p>
            <p className="t-body mt-3 font-medium">500: UI and emphasis — {typeset(site.footer.cta.label)}</p>
            <p className="t-body mt-1 font-semibold">600: small headings — {typeset(about.howIWork[0].title)}</p>
          </div>
          <div className="border-t border-line pt-6">
            <Annotation text="ANNOTATION · JETBRAINS MONO 400 / 500" scramble={false} />
            <p className="t-mono mt-4 text-ink">FIG. 01 — THE SLAB</p>
            <p className="t-mono mt-2 font-medium text-ink">W 1440 · H 900 · LIVE</p>
            <p className="t-mono mt-2 text-muted">PUNE 18.5204° N · 00:00 11:11 23:59</p>
          </div>
          <div className="border-t border-line pt-6 lg:col-span-2">
            <Annotation text="MARKUP · KALAM 300 / 400 · LATIN + DEVANAGARI" scramble={false} />
            <div className="mt-6 flex flex-wrap items-end gap-x-16 gap-y-8">
              <span className="markup-note">{notes.footerCta.text}</span>
              <p className="flex gap-8 font-hand text-ink" style={{ fontSize: "var(--t-h2)", lineHeight: 1.5 }}>
                {site.preloader.greetings.map((g) => (
                  <span key={g} className="font-light">
                    {g}
                  </span>
                ))}
              </p>
            </div>
            <p className="t-small mt-4 text-muted">Only for markup notes (400, --markup, −3°, --t-markup) and the preloader greetings (300, --ink).</p>
          </div>
        </div>
      </Sheet>

      <Sheet index="03" title="Scale">
        <ul>
          {scale.map((s) => (
            <li
              key={s.token}
              className={`grid gap-4 border-t border-line py-8 ${s.wide ? "" : "lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10"}`}
            >
              <div>
                <span className="t-mono block text-ink normal-case">{s.token}</span>
                <span className="t-mono mt-1 block text-muted normal-case">{s.spec}</span>
              </div>
              <div className={`${s.className} min-w-0`}>{s.sample}</div>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet index="04" title="Accent words">
        <div className="grid gap-12">
          <div>
            <Annotation text="HERO LINE · --t-lead" scramble={false} />
            <p className="t-lead measure-lead mt-4">
              <AccentText text={home.hero.line} />
            </p>
          </div>
          <div>
            <Annotation text="SAME LINE AT --t-h2, BASELINE CHECK" scramble={false} />
            <p className="t-h2 mt-4 font-display font-bold" style={{ backgroundImage: "linear-gradient(transparent calc(100% - 0.22em), rgb(92 242 255 / 0.5) calc(100% - 0.22em), rgb(92 242 255 / 0.5) calc(100% - 0.22em + 1px), transparent calc(100% - 0.22em + 1px))", backgroundSize: "100% 1em" }}>
              <AccentText text={home.hero.line} />
            </p>
          </div>
          <div>
            <Annotation text="FOOTER CTA · --t-display" scramble={false} />
            <p className="t-display mt-4 font-display font-bold">
              <AccentText text={site.footer.heading} />
            </p>
          </div>
          <div>
            <Annotation text="CONTACT TITLE · --t-display" scramble={false} />
            <p className="t-display mt-4 font-display font-bold">
              <AccentText text={contact.heading} />
            </p>
          </div>
        </div>
      </Sheet>

      <Sheet index="05" title="Annotated statement">
        <Annotation text="HOME · DIRECTLY AFTER THE HERO · SYNE 700 · --t-display" scramble={false} />
        <Replay label="LABELS SIT ON THE CAP LINE · LINES REVEAL ON SCROLL">
          {(k) => <AnnotatedStatement key={k} items={home.statement} />}
        </Replay>
      </Sheet>

      <Sheet index="06" title="Markup notes">
        <p className="t-small measure mb-8 text-muted">Three on the whole site. Arrows are measured to their target&rsquo;s nearest edge, and again on resize.</p>
        <NoteSamples />
      </Sheet>

      <Sheet index="07" title="Annotations and dimension lines">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <figure>
            <Annotation text="FIG. 01 — THE SLAB" />
            <div className="mt-4 flex gap-4">
              <div className="aspect-[16/10] flex-1 rounded-xl border border-line-strong" />
              <DimensionLine orientation="vertical" label="H 900" />
            </div>
            <DimensionLine label="W 1440" className="mt-4" />
          </figure>
          <ul className="grid content-start gap-4">
            {["SHEET 03 / WORK", "W 1440 · H 900 · LIVE", "PUNE 18.5204° N", "SCROLL TO BRIEF ↓"].map((t) => (
              <li key={t}>
                <Annotation text={t} className="text-ink" />
              </li>
            ))}
          </ul>
        </div>
      </Sheet>

      <Sheet index="08" title="Motion type">
        <Replay label="01 · ASSEMBLE (HERO NAME)">
          {(k) => <AssembleText key={k} as="p" text={"SHREE\nKOLAPE"} className="t-hero font-display font-extrabold" />}
        </Replay>
        <Replay label="02 · LINE REVEAL (SECTION TITLE)">
          {(k) => <LineReveal key={k} as="p" text={"Selected\nWork"} className="t-display font-display font-bold uppercase" />}
        </Replay>
        <Replay label="03 · OUTLINE → FILL (FOOTER CTA)">
          {(k) => <OutlineFill key={k} text={site.footer.heading} className="t-display font-display font-bold" />}
        </Replay>
        <Replay label="04 · TRACKING BREATH (SCROLL THIS INTO THE CENTRE)">
          {(k) => (
            <TrackingBreath key={k} as="p" className="t-display font-display font-bold uppercase">
              The Build
            </TrackingBreath>
          )}
        </Replay>
        <Replay label="06 · BLUR TO SHARP (PARAGRAPHS, HEADINGS): SCROLL IN">
          {(k) => <BlurReveal key={k} text={home.intro.text} className="t-lead max-w-3xl" />}
        </Replay>
        <Replay label="05 · SCRAMBLE (ANNOTATIONS)">
          {(k) => (
            <div key={k} className="grid gap-3">
              <Scramble text="FIG. 01 — THE SLAB" className="t-mono text-ink" />
              <Scramble text="W 1440 · H 900 · LIVE" className="t-mono text-ink" />
              <Scramble text="SHEET 03 / WORK" className="t-mono text-ink" />
            </div>
          )}
        </Replay>
      </Sheet>

      <Sheet index="09" title="Chips">
        <div className="flex flex-wrap items-center gap-4">
          <Chip variant="link" href="/work/vivin" label="View case" />
          <Chip variant="link" href="/contact" label={site.footer.cta.label} />
          <Chip variant="status" live label="Live" />
          <Chip variant="status" label={home.whatIDo.comingSoon} />
          <Chip variant="status" off label="Off" />
          <Chip label="TypeScript" />
        </div>
      </Sheet>

      <Sheet index="10" title="Details">
        <dl className="grid gap-6 sm:grid-cols-2">
          {[
            ["Quotes and apostrophes", typeset(site.preloader.line)],
            ["En dash for ranges", "Feb–Mar 2026"],
            ["Number + unit stay together", typeset("2,000 products · 15 days · 700 products")],
            ["Tabular numerals", "00:00 · 11:11 · 23:59 · 01 02 03"],
          ].map(([term, value]) => (
            <div key={term} className="border-t border-line pt-4">
              <dt className="t-mono text-muted">{term}</dt>
              <dd className="t-lead mt-2 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Sheet>
    </main>
  );
}
