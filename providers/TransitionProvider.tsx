"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import { ScrollTrigger } from "@/lib/gsap";
import { appState, coverScreen, releaseReveal } from "@/lib/motion";
import { pageInfo } from "@/lib/sheets";
import { startSharedZoom } from "@/components/transitions/sharedZoom";
import { useLenis } from "./SmoothScrollProvider";
import { useMotionPrefs } from "./MotionPrefsProvider";

type TransitionContextValue = {
  pathname: string;
  /** Cover the screen and change route behind it. The only way any internal link should change route. */
  navigate: (href: string) => void;
  /** Warm the route's data up before a click (pointer enter, focus). */
  prefetch: (href: string) => void;
  /**
   * The shared-element variant: `source` (an image's box) zooms into the new
   * page's `[data-shared-hero]` instead of the panel. Falls back to navigate().
   */
  navigateShared: (href: string, source: HTMLElement, src: string) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

const COVER_MS = 450; // the ink panel slides up over the page
const HOLD_MS = 150; // at least this long fully covered, so the title's glint reads
const REVEAL_MS = 500; // then the panel carries on upward
const SAFETY_MS = 2500; // never stuck: reveal by now whatever happened
const EASE_BLADE = "cubic-bezier(0.7, 0, 0.2, 1)";

/** Fired the instant the panel starts lifting. Prefer afterReveal() from lib/motion. */
export const TRANSITION_REVEAL_EVENT = "sk:transition-reveal";

type Status = "idle" | "covering" | "shared";

const pathOf = (href: string) => href.split(/[?#]/)[0] || "/";

/**
 * Page transitions, cover first. On click the ink panel starts sliding up on
 * the very next frame (a compositor animation, so it stays smooth while React
 * renders) and the route is pushed at the same moment, so loading overlaps
 * the cover. The panel lifts only when both are true: the new page has
 * committed and painted twice, and the panel has been fully up for HOLD_MS.
 * If the new page lands before the cover is complete, it is kept invisible
 * (from a layout effect, so it never paints) until the panel is up.
 *
 * Browser back/forward: no panel. Next has already changed the page by the
 * time anything here could react, and the browser's own scroll restoration
 * is kept. Reduced motion: no panel either; focus still moves to the h1.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const { reducedMotion } = useMotionPrefs();

  const curtainRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const statusRef = useRef<Status>("idle");
  const prevPathname = useRef(pathname);
  const shared = useRef<ReturnType<typeof startSharedZoom> | null>(null);
  /** The current transition: what it waits for, and its timers. */
  const run = useRef<{
    href: string;
    target: string;
    covered: boolean;
    arrived: boolean;
    timers: number[];
    frames: number[];
  } | null>(null);
  /** A reduced-motion navigation: move focus once the page has changed. */
  const focusPending = useRef(false);

  /** The destination's title (WORK, LAB, a project's name), its glint ready to sweep. */
  const setLabel = useCallback((path: string) => {
    const label = labelRef.current;
    if (!label) return;
    label.textContent = pageInfo(path).name;
    label.classList.remove("wordmark-sweep");
    void label.offsetWidth;
    label.classList.add("wordmark-sweep");
  }, []);

  /** After a navigation, focus moves to the new page's heading (the visible one: hidden pages are kept too). */
  const focusHeading = useCallback(() => {
    const h1 = [...document.querySelectorAll<HTMLElement>("main h1")].find((el) => el.offsetParent !== null);
    if (!h1) return;
    if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
    h1.focus({ preventScroll: true });
  }, []);

  /** Top of the new page, or the element a `#hash` names. */
  const placeScroll = useCallback(
    (href: string) => {
      const hash = href.includes("#") ? decodeURIComponent(href.split("#")[1]) : "";
      const target = hash ? document.getElementById(hash) : null;
      const y = target ? target.getBoundingClientRect().top + window.scrollY : 0;
      lenis?.scrollTo(y, { immediate: true, force: true });
      window.scrollTo(0, y);
    },
    [lenis],
  );

  const showCurtain = useCallback((on: boolean) => {
    const curtain = curtainRef.current;
    if (!curtain) return;
    curtain.style.visibility = on ? "visible" : "hidden";
    curtain.style.pointerEvents = on ? "auto" : "none";
  }, []);

  const animatePanel = useCallback((from: string, to: string, ms: number) => {
    const panel = panelRef.current;
    if (!panel) return null;
    panel.getAnimations().forEach((a) => a.cancel());
    panel.style.transform = to;
    return panel.animate([{ transform: from }, { transform: to }], { duration: ms, easing: EASE_BLADE });
  }, []);

  const endRun = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.timers.forEach((t) => window.clearTimeout(t));
    r.frames.forEach((f) => cancelAnimationFrame(f));
    run.current = null;
  }, []);

  /** Lift the panel: scroll placed, triggers measured, focus moved, then the page's own reveals start. */
  const reveal = useCallback(() => {
    const r = run.current;
    if (!r) return;
    endRun();
    statusRef.current = "idle";
    document.documentElement.removeAttribute("data-pt-hold");
    placeScroll(r.href);
    ScrollTrigger.refresh();
    focusHeading();
    const lift = animatePanel("translateY(0)", "translateY(-100%)", REVEAL_MS);
    releaseReveal();
    window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
    const done = () => {
      if (statusRef.current !== "idle") return; // a new transition already took over
      showCurtain(false);
      if (panelRef.current) panelRef.current.style.transform = "translateY(100%)";
    };
    if (lift) lift.finished.then(done, () => {});
    else done();
  }, [endRun, placeScroll, focusHeading, animatePanel, showCurtain]);

  const tryReveal = useCallback(() => {
    const r = run.current;
    if (r && r.covered && r.arrived) reveal();
  }, [reveal]);

  const prefetch = useCallback((href: string) => router.prefetch(href), [router]);

  const navigate = useCallback(
    (href: string) => {
      if (statusRef.current !== "idle") return; // ignore clicks while a transition is running
      const target = pathOf(href);
      if (target === pathname) return; // same route: the link's own behaviour (hash scroll)

      appState.navigated = true;
      if (reducedMotion || !curtainRef.current || !panelRef.current) {
        focusPending.current = true;
        router.push(href);
        return;
      }

      // 1. Cover, starting on the next frame (WAAPI runs on the compositor).
      statusRef.current = "covering";
      coverScreen();
      setLabel(target);
      showCurtain(true);
      const cover = animatePanel("translateY(100%)", "translateY(0)", COVER_MS);
      const r = { href, target, covered: false, arrived: false, timers: [] as number[], frames: [] as number[] };
      run.current = r;
      const onCovered = () => {
        if (run.current !== r) return;
        r.timers.push(
          window.setTimeout(() => {
            r.covered = true;
            // Up and holding: whatever landed early may show now (it's under the panel).
            document.documentElement.removeAttribute("data-pt-hold");
            tryReveal();
          }, HOLD_MS),
        );
      };
      if (cover) cover.finished.then(onCovered, () => {});
      else onCovered();
      // 2. Navigate as soon as the panel's first frame is out (rendering the
      // new route in the same task would hold that frame back), so loading
      // overlaps the cover.
      r.frames.push(
        requestAnimationFrame(() => {
          r.timers.push(window.setTimeout(() => router.push(href, { scroll: false }), 0));
        }),
      );
      // Never stuck.
      r.timers.push(
        window.setTimeout(() => {
          if (run.current !== r) return;
          r.covered = true;
          r.arrived = true;
          reveal();
        }, SAFETY_MS),
      );
    },
    [pathname, reducedMotion, router, setLabel, showCurtain, animatePanel, tryReveal, reveal],
  );

  const endShared = useCallback(() => {
    shared.current = null;
    statusRef.current = "idle";
    appState.sharedHero = null;
    lenis?.start();
  }, [lenis]);

  const navigateShared = useCallback(
    (href: string, source: HTMLElement, src: string) => {
      const target = pathOf(href);
      if (statusRef.current !== "idle" || target === pathname) return;
      if (reducedMotion) return navigate(href);
      try {
        statusRef.current = "shared";
        appState.navigated = true;
        appState.sharedHero = target;
        coverScreen();
        lenis?.stop();
        shared.current = startSharedZoom(source, src, {
          duration: window.innerWidth < 768 ? 0.6 : 0.9,
          cover: () => {
            router.push(href, { scroll: false });
            window.setTimeout(() => {
              if (statusRef.current !== "shared") return;
              shared.current?.abort();
              endShared();
              releaseReveal();
              window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
            }, SAFETY_MS);
          },
        });
      } catch {
        // Anything unexpected: the normal transition.
        shared.current?.abort();
        endShared();
        releaseReveal();
        navigate(href);
      }
    },
    [pathname, reducedMotion, navigate, router, lenis, endShared],
  );

  // 3. The new route has committed. Before it paints: if the panel isn't up
  // yet, keep the fresh page invisible so it never shows ahead of the cover.
  useLayoutEffect(() => {
    if (prevPathname.current === pathname) return;
    const r = run.current;
    if (statusRef.current === "covering" && r && !r.covered) document.documentElement.setAttribute("data-pt-hold", "");
  }, [pathname]);

  // Then wait two frames, so the new tree has really painted, and reveal.
  useEffect(() => {
    const firstRun = !appState.mounted;
    appState.mounted = true;
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    if (firstRun) return; // first paint of the whole app, nothing to reveal from
    appState.navigated = true;

    if (statusRef.current === "shared" && shared.current) {
      // The zoom: settle onto the new page's hero (the visible one: hidden pages are kept too).
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
      ScrollTrigger.refresh();
      const zoom = shared.current;
      const id = requestAnimationFrame(() => {
        const hero = [...document.querySelectorAll<HTMLElement>("[data-shared-hero]")].find((el) => el.offsetParent) ?? null;
        releaseReveal();
        window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
        zoom.land(hero, endShared);
      });
      return () => cancelAnimationFrame(id);
    }

    const r = run.current;
    if (statusRef.current === "covering" && r) {
      r.frames.push(
        requestAnimationFrame(() => {
          r.frames.push(
            requestAnimationFrame(() => {
              r.arrived = true;
              tryReveal();
            }),
          );
        }),
      );
      return;
    }

    // Back/forward, or a reduced-motion navigation: no panel, the browser keeps its scroll.
    ScrollTrigger.refresh();
    if (focusPending.current) {
      focusPending.current = false;
      focusHeading();
    }
  }, [pathname, lenis, tryReveal, endShared, focusHeading]);

  // Never leave timers behind.
  useEffect(() => endRun, [endRun]);

  // Prefetch the nav and every featured case study once, so navigation is instant.
  useEffect(() => {
    for (const item of [site.home, ...site.nav]) router.prefetch(item.href);
    for (const p of featuredProjects) router.prefetch(`/work/${p.slug}`);
  }, [router]);

  const value = useMemo(() => ({ pathname, navigate, prefetch, navigateShared }), [pathname, navigate, prefetch, navigateShared]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      {/* Cover: an ink panel slides up with a blade edge on top and the destination's title, then lifts away. */}
      <div ref={curtainRef} aria-hidden="true" className="pt-curtain">
        <div ref={panelRef} data-band="ink" className="pt-panel">
          <span className="blade-edge pt-edge" />
          <p ref={labelRef} className="pt-title wordmark-ink font-display font-extrabold uppercase" />
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

export function usePageTransition(): TransitionContextValue {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("usePageTransition must be used inside <TransitionProvider>");
  return ctx;
}
