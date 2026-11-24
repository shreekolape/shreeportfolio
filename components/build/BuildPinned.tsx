"use client";

import { useEffect, useRef } from "react";
import { build } from "@/content/build";
import { home } from "@/content/home";
import { notes } from "@/content/notes";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildScroll, slotsChanged } from "@/lib/slabStore";
import { Chip } from "@/components/ui/Chip";
import { Stamp } from "@/components/ui/Stamp";
import { Annotation } from "@/components/type/Annotation";
import { GhostWord } from "@/components/type/GhostWord";
import { MarkupNote } from "@/components/type/MarkupNote";
import { BlocksFace, CodeTicker, Frame, LiveFace, NotesFace, WireFace } from "./faces";

/** Each stage is a quarter of the scroll; the timeline runs 0–100. */
const STAGE = 25;

/**
 * The pinned Build (desktop): the Slab settles on the stage and, as you
 * scroll, its face goes from sticky-note brief to wireframe to blocks to the
 * live VIVIN screenshot, with a neon marker travelling down the rail. Pinned
 * with CSS `sticky`; the canvas moves in through `data-slab-slot`.
 */
export function BuildPinned() {
  const { heading, figure, stages, stamp, cover, link, code } = build;
  const trackRef = useRef<HTMLDivElement>(null);

  // Tell the Slab a stage exists (and when it goes away again).
  useEffect(() => {
    slotsChanged();
    return slotsChanged;
  }, []);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const q = gsap.utils.selector(track);
      const items = q<HTMLElement>("[data-stage]");
      const showStage = (progress: number) => {
        const active = Math.min(stages.length - 1, Math.floor(progress * stages.length));
        items.forEach((el, i) => {
          el.dataset.stage = i === active ? "active" : i < active ? "done" : "next";
        });
      };
      showStage(0);

      // Arrival: the slab swings in while the stage scrolls up to its pin.
      buildScroll.arrive = 0;
      const arrive = ScrollTrigger.create({
        trigger: track,
        start: "top 90%",
        end: "top top",
        onUpdate: (self) => {
          buildScroll.arrive = gsap.parseEase("power2.out")(self.progress);
        },
        onRefresh: (self) => {
          buildScroll.arrive = gsap.parseEase("power2.out")(self.progress);
        },
      });

      const wires = q<SVGPathElement>("[data-wire]");
      const blocks = q("[data-block]");
      const type = q("[data-type]");
      gsap.set(wires, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set([blocks, type], { scaleX: 0, transformOrigin: "left center" });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.3,
          onUpdate: (self) => showStage(self.progress),
        },
      });

      // The rail: a neon line fills and its marker travels, the whole way down.
      tl.fromTo(q("[data-rail]"), { scaleY: 0 }, { scaleY: 1, duration: 100, ease: "none" }, 0);
      tl.fromTo(q("[data-marker]"), { top: "0%" }, { top: "100%", duration: 100, ease: "none" }, 0);

      // 1 Brief: the client's needs drop on as sticky notes.
      tl.fromTo(
        q("[data-note]"),
        { yPercent: -160, rotation: (i: number) => (i % 2 ? 14 : -12), autoAlpha: 0 },
        {
          yPercent: 0,
          rotation: (i: number) => [-2.5, 2, 1.5, -1.5][i % 4],
          autoAlpha: 1,
          duration: 6,
          ease: "back.out(1.3)",
          stagger: 3.6,
        },
        0.5,
      );
      tl.to(q("[data-note]"), { autoAlpha: 0, scale: 0.8, yPercent: -30, duration: 3, ease: "power2.in", stagger: 0.4 }, STAGE - 2.5);

      // 2 Wireframe: the page layout draws line by line.
      tl.to(wires, { strokeDashoffset: 0, duration: 5, ease: "none", stagger: { amount: 15 } }, STAGE + 1);

      // 3 Build: blocks and type fill in while the code scrolls past.
      const buildAt = STAGE * 2;
      tl.fromTo(q("[data-ticker]"), { autoAlpha: 0, xPercent: 20 }, { autoAlpha: 1, xPercent: 0, duration: 2.5 }, buildAt);
      tl.fromTo(q("[data-ticker-track]"), { yPercent: 0 }, { yPercent: -55, duration: STAGE + 2, ease: "none" }, buildAt);
      tl.to(blocks, { scaleX: 1, duration: 3, stagger: 1.3 }, buildAt + 1);
      tl.to(type, { scaleX: 1, duration: 2, stagger: 0.8 }, buildAt + 8);

      // 4 Live: a scanline wipes down to the real site, and the stamp lands.
      const liveAt = STAGE * 3 + 1;
      tl.fromTo(q("[data-live]"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 9, ease: "power1.inOut" }, liveAt);
      tl.fromTo(q("[data-scan]"), { top: "0%", autoAlpha: 1 }, { top: "100%", duration: 9, ease: "power1.inOut" }, liveAt);
      tl.set(q("[data-scan]"), { autoAlpha: 0 }, liveAt + 9);
      tl.set(q("[data-scan]"), { autoAlpha: 0 }, 0);
      tl.set(q("[data-scan]"), { autoAlpha: 1 }, liveAt);
      tl.to(q("[data-ticker]"), { autoAlpha: 0, duration: 2 }, liveAt + 2);
      tl.fromTo(
        q("[data-stamp]"),
        { autoAlpha: 0, scale: 2.4, rotation: -24 },
        { autoAlpha: 1, scale: 1, rotation: -8, duration: 3, ease: "power3.in" },
        liveAt + 9,
      );
      tl.fromTo(q("[data-outro]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 2.5 }, liveAt + 12.5);
      tl.set({}, {}, 100);

      return () => {
        arrive.kill();
        buildScroll.arrive = 1;
      };
    },
    { scope: trackRef },
  );

  return (
    <div ref={trackRef} className="build-track">
      <div className="build-stage">
        <GhostWord text={home.ghost.build} em={5.03} refract className="top-1/2 -translate-y-1/2" />
        <div data-slab-slot="build" aria-hidden="true" className="pointer-events-none absolute inset-0" />

        <div className="wrap sheet relative h-full items-center">
          <div className="col-span-4">
            <h2 id="build-heading" className="t-h2 font-display font-bold uppercase">
              {heading}
            </h2>
            <div className="build-rail mt-10">
              <span aria-hidden="true" className="build-rail-line" />
              <span aria-hidden="true" data-rail="" className="build-rail-line build-rail-fill" />
              <span aria-hidden="true" data-marker="" className="build-marker" />
              <ol>
                {stages.map((stage, i) => (
                  <li key={stage.label} data-stage="next" className="build-step">
                    <p className="build-step-label t-mono" style={{ top: `${(i * 100) / stages.length}%` }}>
                      {String(i + 1).padStart(2, "0")} {stage.label}
                    </p>
                    <div className="build-step-copy">
                      <h3 className="t-h3 font-display font-bold">{stage.title}</h3>
                      <p className="t-small mt-2 text-muted">{stage.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <figure data-slab-box="" className="build-slab relative col-span-7 col-start-6">
            <figcaption className="slab-caption">
              <Annotation text={figure} />
            </figcaption>
            <Frame url={home.hero.slab.url} />
            <div className="build-face">
              <WireFace />
              <BlocksFace />
              <NotesFace notes={build.notes} />
              <CodeTicker lines={code} />
              <div data-live="" className="absolute inset-0">
                <LiveFace cover={cover} />
              </div>
              <span aria-hidden="true" data-scan="" className="build-scan" />
            </div>
            <Stamp label={stamp} className="build-stamp" />
            <div data-outro="" className="build-outro">
              <Chip variant="link" href={link.href} label={link.label} />
              <MarkupNote note={notes.buildLive} />
            </div>
          </figure>
        </div>
      </div>
    </div>
  );
}
