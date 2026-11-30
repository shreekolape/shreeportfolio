"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { Project } from "@/content/types";
import { appState } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/typography";

/**
 * Wireframe → live: a project's cover first as its white line drawing, then a
 * neon scanline wipes down to the real screenshot. `trigger="view"` plays once
 * as it enters; `trigger="hover"` plays while its link is hovered or focused.
 * Server-rendered live, so without JavaScript the real screenshot simply shows.
 */
export function WireLive({
  project,
  sizes,
  priority,
  trigger = "view",
}: {
  project: Project;
  sizes: string;
  priority?: boolean;
  trigger?: "view" | "hover";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      // Arrived by zooming this very screenshot in: it is already live.
      if (trigger === "view" && appState.sharedHero === window.location.pathname) return;
      const live = el.querySelector("[data-live]");
      const scan = el.querySelector("[data-scan]");
      const tl = gsap
        .timeline({ paused: true, defaults: { duration: 1.1, ease: "power2.inOut" } })
        .fromTo(live, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
        .fromTo(scan, { top: "0%", autoAlpha: 1 }, { top: "100%" }, 0)
        .set(scan, { autoAlpha: 0 });
      tl.progress(0.0001).pause();
      gsap.set(scan, { autoAlpha: 0 });

      if (trigger === "hover") {
        const link = el.closest("a");
        const on = () => {
          gsap.set(scan, { autoAlpha: 1 });
          tl.timeScale(1).play();
        };
        const off = () => tl.timeScale(2).reverse();
        link?.addEventListener("pointerenter", on);
        link?.addEventListener("pointerleave", off);
        link?.addEventListener("focus", on);
        link?.addEventListener("blur", off);
        return () => {
          link?.removeEventListener("pointerenter", on);
          link?.removeEventListener("pointerleave", off);
          link?.removeEventListener("focus", on);
          link?.removeEventListener("blur", off);
          tl.kill();
          gsap.set([live, scan], { clearProps: "all" });
        };
      }

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 70%",
        once: true,
        onEnter: () => {
          gsap.delayedCall(0.5, () => {
            gsap.set(scan, { autoAlpha: 1 });
            tl.play();
          });
        },
      });
      return () => {
        st.kill();
        tl.kill();
        gsap.set([live, scan], { clearProps: "all" });
      };
    },
    { scope: ref, dependencies: [project.slug, trigger] },
  );

  if (!project.cover.src || !project.wire) return null;
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-paper-deep">
      <Image src={project.wire} alt="" aria-hidden="true" fill sizes={sizes} className="object-cover" />
      <div data-live="" className="absolute inset-0">
        <Image src={project.cover.src} alt={project.cover.alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
      </div>
      <span data-scan="" aria-hidden="true" className="build-scan invisible" />
    </div>
  );
}
