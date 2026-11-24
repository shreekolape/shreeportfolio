"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { workPage } from "@/content/labels";
import { notes } from "@/content/notes";
import { projectFilters } from "@/content/projects";
import { site } from "@/content/site";
import type { Project, ProjectFilter } from "@/content/types";
import { gsap } from "@/lib/gsap";
import { isLive, statusWord } from "@/lib/projectStatus";
import { projectSheet } from "@/lib/sheets";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { MarkupNote } from "@/components/type/MarkupNote";
import { Chip } from "@/components/ui/Chip";
import { TypographicCover } from "@/components/ui/TypographicCover";
import { LayersPanel } from "./LayersPanel";

const layers = projectFilters.filter((f): f is ProjectFilter => f !== "All");

/**
 * The drawing register: one row per project, like an architect's sheet list,
 * with a CAD-style Layers panel. Hovering a row floats a preview of its
 * wireframe whose glass Lens shows the live screenshot: moving along the row
 * moves the Lens. Touch: a tap expands an inline preview. Reduced motion: a
 * still thumbnail per row.
 */
export function Register({ projects }: { projects: readonly Project[] }) {
  const { finePointer, reducedMotion } = useMotionPrefs();
  const [on, setOn] = useState<ReadonlySet<ProjectFilter>>(() => new Set(layers));
  const [open, setOpen] = useState<string | null>(null);
  const [shownLive, setShownLive] = useState(false);
  const [hovered, setHovered] = useState<Project | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  // Touch and reduced-motion behaviour only exists after hydration; before it, every row is a plain link.
  const hover = finePointer && !reducedMotion;
  const tap = !finePointer && !reducedMotion;
  const isOn = (p: Project) => p.tags.some((t) => on.has(t));
  const shown = projects.filter(isOn).length;

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !hover) return;
    mover.current = {
      x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" }),
    };
    return () => {
      mover.current = null;
      gsap.killTweensOf(el);
    };
  }, [hover]);

  const onMove = (e: PointerEvent<HTMLElement>, project: Project) => {
    const el = previewRef.current;
    if (!hover || !el || e.pointerType !== "mouse") return;
    const row = e.currentTarget.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    // Beside the cursor, on whichever side has room.
    const x = e.clientX + 36 + w < window.innerWidth - 16 ? e.clientX + 36 : e.clientX - 36 - w;
    const y = Math.min(window.innerHeight - h - 16, Math.max(88, e.clientY - h / 2));
    if (!hovered) gsap.set(el, { x, y });
    mover.current?.x(x);
    mover.current?.y(y);
    // The Lens looks at the spot that matches the cursor's place along the row.
    el.style.setProperty("--lens-x", `${(((e.clientX - row.left) / row.width) * 100).toFixed(1)}%`);
    el.style.setProperty("--lens-y", `${(((e.clientY - row.top) / row.height) * 100).toFixed(1)}%`);
    if (hovered?.slug !== project.slug) setHovered(project);
  };

  const onRowClick = (e: MouseEvent, slug: string) => {
    if (!tap || (e.target as Element).closest(".register-inline")) return;
    e.preventDefault();
    setShownLive(false);
    setOpen((current) => (current === slug ? null : slug));
  };

  return (
    <div className="sheet mt-16 gap-y-10">
      <div className="col-span-full lg:order-2 lg:col-span-2 lg:col-start-11">
        <LayersPanel layers={layers} on={on} onChange={setOn} shown={shown} total={projects.length} />
      </div>

      <div className="col-span-full lg:order-1 lg:col-span-10 lg:col-start-1 lg:row-start-1" onPointerLeave={() => setHovered(null)}>
        <div aria-hidden="true" className="register-head t-mono text-muted">
          {workPage.columns.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        <ul className="border-t border-line-strong">
          {projects.map((p, i) => (
            <li key={p.slug} data-off={isOn(p) ? undefined : ""} inert={!isOn(p)} className="register-item">
              <div className="register-clip">
                <article
                  className="register-row group"
                  onPointerMove={(e) => onMove(e, p)}
                  onClickCapture={(e) => onRowClick(e, p.slug)}
                >
                  <p className="t-mono register-sheet text-muted">
                    {workPage.sheetWord} {projectSheet(p.slug)}
                  </p>
                  <div className="register-title">
                    <h2 className="t-h3 font-display font-bold">
                      {/* The link covers the whole row. */}
                      <TransitionLink
                        href={`/work/${p.slug}`}
                        data-cursor={site.cursor.view}
                        aria-expanded={tap ? open === p.slug : undefined}
                        onFocus={() => setHovered(null)}
                        className="register-link"
                      >
                        {p.title}
                      </TransitionLink>
                    </h2>
                    {i === 0 && <MarkupNote note={notes.startHere} className="register-note" />}
                  </div>
                  <p className="t-mono register-category text-muted">
                    {p.category}
                    {p.label && <span className="mt-1 block">{p.label}</span>}
                  </p>
                  <ul aria-label={workPage.columns[3]} className="register-tags">
                    {p.stack.map((item) => (
                      <li key={item}>
                        <Chip label={item} />
                      </li>
                    ))}
                  </ul>
                  <div className="register-status">
                    <Chip variant="status" live={isLive(p)} label={statusWord(p)} />
                  </div>
                  {reducedMotion && (
                    <div className="register-thumb relative">
                      <Cover project={p} sizes="(min-width: 1024px) 25vw, 100vw" />
                    </div>
                  )}
                  {tap && open === p.slug && (
                    <div className="register-inline">
                      <div className="relative aspect-video overflow-hidden border border-line-strong">
                        <Cover project={p} sizes="100vw" wire={!shownLive} />
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {p.cover.src && (
                          <Chip
                            variant="link"
                            live={shownLive}
                            onClick={() => setShownLive((v) => !v)}
                            label={workPage.showLive}
                            aria-pressed={shownLive}
                          />
                        )}
                        <Chip variant="link" href={`/work/${p.slug}`} label={workPage.viewCase} />
                      </div>
                    </div>
                  )}
                  <span aria-hidden="true" className="register-rule" />
                </article>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {hover && (
        <div ref={previewRef} aria-hidden="true" data-on={hovered ? "" : undefined} className="register-preview">
          {projects.map((p) => (
            <div key={p.slug} data-on={hovered?.slug === p.slug ? "" : undefined} className="register-preview-face">
              {p.cover.src && p.wire ? (
                <>
                  <Image src={p.wire} alt="" fill sizes="440px" className="object-cover" />
                  <div className="lens-live">
                    <Image src={p.cover.src} alt="" fill sizes="440px" className="object-cover object-top" />
                  </div>
                  <span className="lens-ring chrome-ice" />
                </>
              ) : (
                <Cover project={p} sizes="440px" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Cover({ project, sizes, wire }: { project: Project; sizes: string; wire?: boolean }) {
  if (!project.cover.src) return <TypographicCover title={project.title} subtitle={project.category} aspect="16 / 9" className="h-full" />;
  const src = wire && project.wire ? project.wire : project.cover.src;
  return <Image src={src} alt={wire ? "" : project.cover.alt} fill sizes={sizes} className="bg-paper-deep object-cover object-top" />;
}
