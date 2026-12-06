"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Selected Work holds still at its end while the ink Lab band slides up over
 * it, like a sheet being cut: Work is sticky with a top that lets its last
 * screen rest in view. The stickiness lives inside this wrapper, which ends
 * with the Lab, so it never reaches later sections.
 */
export function CutZone({ work, lab }: { work: ReactNode; lab: ReactNode }) {
  const pinRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pin = pinRef.current;
    if (!pin) return;
    const set = () => {
      pin.style.top = `${Math.min(0, window.innerHeight - pin.offsetHeight)}px`;
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(pin);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);
  return (
    <div className="cutzone">
      <div ref={pinRef} className="work-pin">
        {work}
      </div>
      {lab}
    </div>
  );
}
