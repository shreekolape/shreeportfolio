"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useIdleGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { Stamp } from "@/components/ui/Stamp";
import { afterReveal } from "@/lib/motion";

/** The outcome's approval stamp: lands once as it scrolls in, rotated about -6°. */
export function ApprovalStamp({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const tween = gsap.from(el, { scale: 2.2, rotation: 8, autoAlpha: 0, duration: 0.45, ease: "power3.in", paused: true });
      const st = ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => afterReveal(() => tween.play()) });
      return () => {
        st.kill();
        tween.kill();
        gsap.set(el, { clearProps: "all" });
      };
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="inline-block">
      <Stamp label={label} className="stamp-large" />
    </div>
  );
}
