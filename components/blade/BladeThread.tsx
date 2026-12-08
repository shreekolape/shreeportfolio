"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { Star } from "./Star";

/** Only roomy desktops with a mouse get the thread; touch and phones never render it. */
const DESKTOP = "(min-width: 64rem) and (pointer: fine)";

/** Home's sections, in order: where each tick sits and where it scrolls to. */
const HOME_SECTIONS = [
  { key: "hero", selector: "section.hero" },
  { key: "work", selector: ".cutzone" },
  { key: "lab", selector: "section.lab" },
  { key: "services", selector: "section.services" },
  // Only on the page once testimonials are switched on.
  { key: "words", selector: "section.testimonials" },
  { key: "footer", selector: "footer.site-footer" },
] as const;

type Tick = { key: (typeof HOME_SECTIONS)[number]["key"]; name: string; at: number; y: number };

const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

/**
 * The blade thread: a 1px track down the left edge whose 2px chrome fill
 * draws with the page's scroll progress, a small star riding the tip (it
 * turns with progress, except under reduced motion). On the home page,
 * ticks mark where each section starts; each is a button that scrolls
 * there, naming the section on hover or focus, and turns vermilion once
 * the fill passes it. Desktop with a mouse only.
 */
export function BladeThread() {
  const desktop = useMediaQuery(DESKTOP, false);
  if (!desktop) return null;
  return <Thread />;
}

function Thread() {
  const pathname = usePathname();
  const lenis = useLenis();
  const home = pathname === "/";
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const starRef = useRef<HTMLSpanElement>(null);
  const [ticks, setTicks] = useState<Tick[]>([]);
  const [progress, setProgress] = useState(0);

  // Progress: read on scroll, written once per frame.
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    const star = starRef.current;
    if (!root || !track || !fill || !star) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let lastStep = -1;

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const h = track.clientHeight;
      fill.style.transform = `scaleY(${p})`;
      star.style.transform = `translate(-50%, ${p * h - 6}px)${reduced ? "" : ` rotate(${p * 360}deg)`}`;
      // Over an ink band (or not), sampled at the thread's own x, mid-screen.
      const under = document.elementsFromPoint(20, window.innerHeight / 2).find((el) => !root.contains(el));
      const band = under?.closest("[data-band]")?.getAttribute("data-band");
      root.toggleAttribute("data-on-ink", band === "ink");
      // Ticks only need to know when the fill passes them: re-render on change of a coarse step.
      const step = Math.round(p * 1000);
      if (step !== lastStep) {
        lastStep = step;
        setProgress(p);
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    const off = lenis?.on("scroll", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      off?.();
    };
  }, [lenis, pathname]);

  // Ticks: where each home section starts, as a share of the scroll. Re-measured on
  // resize, once fonts and images have loaded, and whenever the page's height changes.
  useEffect(() => {
    const track = trackRef.current;
    if (!home || !track) {
      setTicks([]);
      return;
    }
    let timer = 0;
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) * 16 || 72;
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const h = track.clientHeight;
      const next: Tick[] = [];
      for (const s of HOME_SECTIONS) {
        const el = document.querySelector(s.selector);
        if (!el) continue;
        const y = s.key === "hero" ? 0 : Math.max(0, docTop(el) - headerH);
        const at = max > 0 ? Math.min(1, y / max) : 0;
        next.push({ key: s.key, name: site.thread.names[s.key], at, y: Math.round(at * h) });
      }
      setTicks(next);
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 120);
    };
    measure();
    document.fonts?.ready.then(later).catch(() => {});
    window.addEventListener("load", later);
    window.addEventListener("resize", later);
    const ro = new ResizeObserver(later);
    ro.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", later);
      window.removeEventListener("resize", later);
      ro.disconnect();
    };
  }, [home, pathname]);

  const go = (key: Tick["key"]) => {
    const s = HOME_SECTIONS.find((x) => x.key === key);
    const el = s && document.querySelector(s.selector);
    if (!el) return;
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) * 16 || 72;
    const y = key === "hero" ? 0 : docTop(el) - headerH;
    const instant = prefersReducedMotion();
    if (lenis && !instant) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: instant ? "auto" : "smooth" });
  };

  return (
    <div ref={rootRef} className="thread">
      <div ref={trackRef} className="thread-track">
        <span ref={fillRef} aria-hidden="true" className="thread-fill" />
        <span ref={starRef} aria-hidden="true" className="thread-star">
          <Star />
        </span>
        {ticks.length > 0 && (
          <nav aria-label={site.thread.label}>
            <ul>
              {ticks.map((t) => (
                <li key={t.key} className="thread-tick" style={{ "--tick-y": `${t.y}px` } as CSSProperties} data-passed={progress + 0.0005 >= t.at ? "" : undefined}>
                  <button type="button" aria-label={site.thread.goTo.replace("{name}", t.name)} onClick={() => go(t.key)}>
                    <span aria-hidden="true" className="thread-mark" />
                    <span aria-hidden="true" className="thread-name t-mono">
                      {t.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
