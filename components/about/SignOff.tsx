"use client";

import { useRef } from "react";
import { about } from "@/content/about";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";

const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

/**
 * "Drawn & approved by": a signature that writes itself in as it enters. The
 * name set in type for now; when `signature.svg` holds a path, that is drawn
 * stroke by stroke instead.
 */
export function SignOff({ sheet }: { sheet: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { signOff, signature } = about;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const st = { trigger: el, start: "top 82%", once: true };
      const path = el.querySelector("path");
      if (path) gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut", scrollTrigger: st });
      else
        gsap.fromTo(
          el.querySelector("[data-sign]"),
          { clipPath: "inset(-20% 100% -20% -5%)" },
          { clipPath: "inset(-20% -5% -20% -5%)", duration: 1.6, ease: "power1.inOut", scrollTrigger: st },
        );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="sheet items-end gap-y-8">
      <div className="col-span-full md:col-span-5 lg:col-span-6">
        <p className="t-mono text-muted">{signOff.label}</p>
        <div className="mt-6 border-b border-line-strong pb-3">
          {signature.svg ? (
            <svg role="img" aria-label={site.name} viewBox={signature.viewBox} className="h-24 w-auto max-w-full">
              <path d={signature.svg} pathLength={1} fill="none" stroke="var(--text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <p data-sign="" className="signature">
              {site.name}
            </p>
          )}
        </div>
      </div>
      <p className="t-mono col-span-full flex gap-8 pb-3 text-muted md:col-span-3 lg:col-span-4 lg:col-start-8">
        <span>{REV}</span>
        <span>{sheet}</span>
      </p>
    </div>
  );
}
