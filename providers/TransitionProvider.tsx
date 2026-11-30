"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { appState } from "@/lib/motion";
import { BLADE_EASE } from "@/lib/sheetEase";
import { pageInfo } from "@/lib/sheets";
import { startSharedZoom } from "@/components/transitions/sharedZoom";
import { useLenis } from "./SmoothScrollProvider";
import { useMotionPrefs } from "./MotionPrefsProvider";

type TransitionContextValue = {
  pathname: string;
  /** Cover the screen, then navigate. The only way any internal link should change route. */
  navigate: (href: string) => void;
  /**
   * The shared-element variant: `source` (an image's box) zooms into the new
   * page's `[data-shared-hero]` instead of the curtain. Falls back to navigate().
   */
  navigateShared: (href: string, source: HTMLElement, src: string) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

const COVER_DURATION = 0.55; // the ink panel slides up over the page
const HOLD_SECONDS = 0.3; // the destination's title holds while its glint runs
const REVEAL_DURATION = 0.6; // then the panel carries on upward
const QUICK_REVEAL_DURATION = 0.3; // untracked navigations (back/forward): a snap-cover, lifted fast
const MOUNT_FALLBACK_MS = 3000;

/** Fired the instant the curtain starts lifting, for content (e.g. the hero) timed to it. */
export const TRANSITION_REVEAL_EVENT = "sk:transition-reveal";

type Status = "idle" | "covering" | "waiting" | "shared";

/**
 * Curtain page transitions, in a fixed order: Cover (animate in) → Navigate
 * (router.push, only once fully covered) → Wait (stay opaque until the new
 * route's pathname shows up and one frame has painted) → Reveal (animate
 * out). This is the one place that animates on route change; every internal
 * link goes through `navigate()` via <TransitionLink>.
 *
 * Browser back/forward is a hard limit: Next's router reacts to `popstate`
 * (and updates `pathname`, which this provider observes) before any listener
 * this provider could register of its own gets a turn — there is no reliable
 * hook to cover the screen *before* a native history navigation repaints.
 * So for any pathname change this provider didn't itself drive (that `status`
 * check below), it snap-covers for one frame and plays a quick reveal instead
 * of the old bug: a slow fade appearing *after* the new page was already shown.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const { reducedMotion } = useMotionPrefs();

  const curtainRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  /** The destination's title (WORK, LAB, a project's name), its glint ready to sweep. */
  const setLabel = useCallback((path: string) => {
    const label = labelRef.current;
    if (!label) return;
    label.textContent = pageInfo(path).name;
    label.classList.remove("wordmark-sweep");
    void label.offsetWidth;
    label.classList.add("wordmark-sweep");
  }, []);
  const statusRef = useRef<Status>("idle");
  const fallbackTimer = useRef<number | null>(null);
  const prevPathname = useRef(pathname);
  const shared = useRef<ReturnType<typeof startSharedZoom> | null>(null);

  const resetScrollInstant = useCallback(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [lenis]);

  const clearFallback = useCallback(() => {
    if (fallbackTimer.current !== null) {
      window.clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  }, []);

  /** After a navigation, focus moves to the new page's heading (the visible one: hidden pages are kept too). */
  const focusHeading = useCallback(() => {
    const h1 = [...document.querySelectorAll<HTMLElement>("main h1")].find((el) => el.offsetParent !== null);
    if (!h1) return;
    if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
    h1.focus({ preventScroll: true });
  }, []);

  const reveal = useCallback(
    (quick: boolean) => {
      clearFallback();
      statusRef.current = "idle";
      window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
      const curtain = curtainRef.current;
      const panel = panelRef.current;
      if (!curtain || !panel) return;
      gsap.killTweensOf([curtain, panel]);
      // The panel carries on upward: the same direction it came in.
      gsap
        .timeline({
          delay: quick ? 0 : HOLD_SECONDS,
          onComplete: () => {
            gsap.set(curtain, { autoAlpha: 0, pointerEvents: "none" });
            gsap.set(panel, { yPercent: 100 });
            focusHeading();
          },
        })
        .to(panel, { yPercent: -100, duration: quick ? QUICK_REVEAL_DURATION : REVEAL_DURATION, ease: BLADE_EASE });
    },
    [clearFallback, focusHeading],
  );

  const navigate = useCallback(
    (href: string) => {
      if (statusRef.current !== "idle") return; // ignore clicks while a transition is running
      const targetPath = href.split(/[?#]/)[0] || "/";
      if (targetPath === pathname) return; // ignore clicks on the current route

      if (reducedMotion || !curtainRef.current) {
        router.push(href);
        return;
      }

      statusRef.current = "covering";
      appState.navigated = true;
      const curtain = curtainRef.current;
      const panel = panelRef.current;
      setLabel(targetPath);
      gsap.killTweensOf([curtain, panel]);
      gsap.set(curtain, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(panel, { yPercent: 100 });
      gsap
        .timeline({
          onComplete: () => {
            statusRef.current = "waiting";
            router.push(href, { scroll: false });
            // Never leave the overlay stuck covering the page if the route somehow never mounts.
            clearFallback();
            fallbackTimer.current = window.setTimeout(() => {
              if (statusRef.current === "waiting") reveal(false);
            }, MOUNT_FALLBACK_MS);
          },
        })
        .to(panel, { yPercent: 0, duration: COVER_DURATION, ease: BLADE_EASE });
    },
    [pathname, reducedMotion, router, clearFallback, reveal, setLabel],
  );

  const endShared = useCallback(() => {
    clearFallback();
    shared.current = null;
    statusRef.current = "idle";
    appState.sharedHero = null;
    lenis?.start();
  }, [clearFallback, lenis]);

  const navigateShared = useCallback(
    (href: string, source: HTMLElement, src: string) => {
      const targetPath = href.split(/[?#]/)[0] || "/";
      if (statusRef.current !== "idle" || targetPath === pathname) return;
      if (reducedMotion) return navigate(href);
      try {
        statusRef.current = "shared";
        appState.navigated = true;
        appState.sharedHero = targetPath;
        lenis?.stop();
        shared.current = startSharedZoom(source, src, {
          duration: window.innerWidth < 768 ? 0.6 : 0.9,
          cover: () => {
            router.push(href, { scroll: false });
            clearFallback();
            fallbackTimer.current = window.setTimeout(() => {
              if (statusRef.current !== "shared") return;
              shared.current?.abort();
              endShared();
              window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
            }, MOUNT_FALLBACK_MS);
          },
        });
      } catch {
        // Anything unexpected: the normal transition.
        shared.current?.abort();
        endShared();
        navigate(href);
      }
    },
    [pathname, reducedMotion, navigate, router, lenis, clearFallback, endShared],
  );

  // The new route's pathname has shown up here. One more rAF so the new tree
  // has actually painted, then reset scroll and reveal.
  useEffect(() => {
    const firstRun = !appState.mounted;
    appState.mounted = true;
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    if (firstRun) return; // first paint of the whole app, nothing to reveal from
    appState.navigated = true;

    resetScrollInstant();
    ScrollTrigger.refresh();

    if (statusRef.current === "shared" && shared.current) {
      // The zoom: settle onto the new page's hero (the visible one: hidden pages are kept too).
      const zoom = shared.current;
      const id = requestAnimationFrame(() => {
        const hero = [...document.querySelectorAll<HTMLElement>("[data-shared-hero]")].find((el) => el.offsetParent) ?? null;
        window.dispatchEvent(new Event(TRANSITION_REVEAL_EVENT));
        zoom.land(hero, endShared);
      });
      return () => cancelAnimationFrame(id);
    }

    if (statusRef.current === "waiting") {
      // Driven by navigate(): the curtain is already fully covering.
      const id = requestAnimationFrame(() => reveal(false));
      return () => cancelAnimationFrame(id);
    }

    // Not driven by navigate(): browser back/forward, or the URL changed some
    // other way. Can't cover beforehand (see the comment above the component),
    // so snap-cover for one frame and reveal quickly rather than leaving a
    // flash of the new page with no transition at all.
    if (reducedMotion || !curtainRef.current || !panelRef.current) return;
    gsap.killTweensOf([curtainRef.current, panelRef.current]);
    setLabel(pathname);
    gsap.set(curtainRef.current, { autoAlpha: 1, pointerEvents: "auto" });
    gsap.set(panelRef.current, { yPercent: 0 });
    const id = requestAnimationFrame(() => reveal(true));
    return () => cancelAnimationFrame(id);
  }, [pathname, reducedMotion, reveal, resetScrollInstant, setLabel, endShared]);

  // Prefetch the nav and every featured case study once, so navigation is instant.
  useEffect(() => {
    for (const item of [site.home, ...site.nav]) router.prefetch(item.href);
    for (const p of featuredProjects) router.prefetch(`/work/${p.slug}`);
  }, [router]);

  const value = useMemo(() => ({ pathname, navigate, navigateShared }), [pathname, navigate, navigateShared]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      {/* Cover: an ink panel slides up with a blade edge on top and the destination's title, then lifts away. */}
      <div ref={curtainRef} aria-hidden="true" className="invisible pointer-events-none fixed inset-0 z-[90] overflow-hidden opacity-0">
        <div ref={panelRef} data-band="ink" className="absolute inset-0 grid translate-y-full place-items-center px-4">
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
