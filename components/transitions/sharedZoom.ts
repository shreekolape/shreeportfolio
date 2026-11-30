import { gsap } from "@/lib/gsap";
import { SHEET_EASE } from "@/lib/sheetEase";

type Rect = { left: number; top: number; width: number; height: number };

const rectOf = (el: Element): Rect => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/**
 * The zoom from a screenshot into a case study: a fixed clone of the image
 * grows from where it is while a paper veil covers the page. `cover()` runs
 * once the page is hidden (navigate then); `land()` moves the clone onto the
 * new page's hero and lifts the veil; `abort()` cleans up at any point.
 */
export function startSharedZoom(source: HTMLElement, src: string, { duration, cover }: { duration: number; cover: () => void }) {
  const from = rectOf(source);
  const veil = document.createElement("div");
  veil.className = "shared-veil";
  const clone = document.createElement("div");
  clone.className = "shared-clone";
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  clone.append(img);
  document.body.append(veil, clone);

  // Until the hero has been measured: the content width, centred.
  const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pad")) || 16;
  const w = Math.min(window.innerWidth - 2 * pad, 1440);
  const target: Rect = { left: (window.innerWidth - w) / 2, top: (window.innerHeight - (w * 9) / 16) / 2, width: w, height: (w * 9) / 16 };
  const state = { p: 0 };
  const place = () => {
    const k = state.p;
    clone.style.left = `${from.left + (target.left - from.left) * k}px`;
    clone.style.top = `${from.top + (target.top - from.top) * k}px`;
    clone.style.width = `${from.width + (target.width - from.width) * k}px`;
    clone.style.height = `${from.height + (target.height - from.height) * k}px`;
  };
  place();

  let covered = false;
  const flight = gsap.timeline();
  flight.to(state, { p: 1, duration, ease: SHEET_EASE, onUpdate: place }, 0);
  flight.to(veil, {
    opacity: 1,
    duration: duration * 0.45,
    ease: "power2.out",
    onComplete: () => {
      covered = true;
      cover();
    },
  }, 0);

  const cleanup = () => {
    flight.kill();
    gsap.killTweensOf([target, veil, clone]);
    veil.remove();
    clone.remove();
  };

  return {
    /** The new page is mounted: settle onto its hero (if there is one), lift the veil, fade the clone. */
    land(hero: Element | null, onDone: () => void) {
      const settle = () => {
        if (hero) {
          // Retarget smoothly, even if the flight is still under way.
          gsap.to(target, { ...rectOf(hero), duration: 0.35, ease: "power3.out", onUpdate: place });
        }
        gsap
          .timeline({ delay: hero ? 0.3 : 0, onComplete: () => (cleanup(), onDone()) })
          .to(veil, { opacity: 0, duration: 0.3, ease: "power2.out" })
          .to(clone, { opacity: 0, duration: 0.15 }, hero ? ">-0.05" : 0);
      };
      if (flight.progress() >= 1) settle();
      else flight.eventCallback("onComplete", settle);
    },
    abort() {
      cleanup();
    },
    get covered() {
      return covered;
    },
  };
}
