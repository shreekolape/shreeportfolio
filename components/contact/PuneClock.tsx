"use client";

import { useEffect, useState } from "react";
import { PUNE_TIME_ZONE } from "@/lib/time";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

const parts = new Intl.DateTimeFormat("en-GB", {
  timeZone: PUNE_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Live Pune time on a blueprint clock dial. Under reduced motion it shows the time it loaded with, still. */
export function PuneClock({ label, className = "" }: { label: string; className?: string }) {
  const { reducedMotion } = useMotionPrefs();
  const [time, setTime] = useState<[number, number, number] | null>(null);

  useEffect(() => {
    const read = () => setTime(parts.format(new Date()).split(":").map(Number) as [number, number, number]);
    const first = requestAnimationFrame(read);
    if (reducedMotion) return () => cancelAnimationFrame(first);
    const id = window.setInterval(read, 1000);
    return () => {
      cancelAnimationFrame(first);
      window.clearInterval(id);
    };
  }, [reducedMotion]);

  const [h, m, s] = time ?? [0, 0, 0];
  const clock = time ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` : "--:--";

  return (
    <figure className={className}>
      <svg aria-hidden="true" viewBox="-110 -110 220 220" className="w-full">
        <g fill="none" stroke="var(--line-strong)" strokeWidth="0.6">
          <circle r="104" />
          <circle r="84" strokeOpacity="0.5" />
          <circle r="56" strokeOpacity="0.35" />
          <circle r="28" strokeOpacity="0.35" />
          <path d="M-110 0H110M0 -110V110" strokeOpacity="0.35" strokeDasharray="2 3" />
          {Array.from({ length: 60 }, (_, i) => (
            <path key={i} d={`M0 -104V${i % 5 ? -100 : -95}`} transform={`rotate(${i * 6})`} />
          ))}
        </g>
        <g fill="var(--muted)" fontSize="8" textAnchor="middle" style={{ fontFamily: "var(--font-mono)" }}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = ((i + 1) * Math.PI) / 6;
            return (
              <text key={i} x={(Math.sin(a) * 89).toFixed(2)} y={(-Math.cos(a) * 89 + 2.8).toFixed(2)}>
                {i + 1}
              </text>
            );
          })}
        </g>
        {time && (
          <g stroke="var(--accent)" strokeLinecap="round">
            <path d="M0 8V-46" strokeWidth="2.6" transform={`rotate(${((h % 12) + m / 60) * 30})`} />
            <path d="M0 10V-72" strokeWidth="1.8" transform={`rotate(${(m + s / 60) * 6})`} />
            {!reducedMotion && <path d="M0 16V-82" strokeWidth="0.7" transform={`rotate(${s * 6})`} />}
            <circle r="3" fill="var(--paper)" strokeWidth="1.6" />
          </g>
        )}
      </svg>
      <figcaption className="t-mono mt-4 text-center text-muted">
        {label} · <time className="text-ink">{clock}</time>
      </figcaption>
    </figure>
  );
}
