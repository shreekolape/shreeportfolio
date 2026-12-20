import Image from "next/image";
import type { CSSProperties } from "react";
import type { SlabScreen } from "./Slab";

/**
 * The Slab in CSS 3D: an ink device tilted in perspective, with a browser
 * bar and a screen whose images crossfade (and catch a glass glint on every
 * change), floating over a soft shadow. Phones, touch, reduced motion and no
 * WebGL get this; on desktop it holds the place until the 3D Slab is ready.
 * The first screen is the page's largest image, visible at first paint.
 */
export function CssSlab({ screens, index, tilt, hidden }: { screens: readonly SlabScreen[]; index: number; tilt?: CSSProperties; hidden?: boolean }) {
  return (
    <div className="cslab" data-hidden={hidden ? "" : undefined} aria-hidden={hidden || undefined}>
      <div className="cslab-float">
        <div className="cslab-device" style={tilt}>
          {[
            ["0%", "0%"],
            ["100%", "0%"],
            ["0%", "100%"],
            ["100%", "100%"],
          ].map(([left, top]) => (
            <span key={left + top} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />
          ))}
          <div aria-hidden="true" className="cslab-bar">
            <i />
            <i />
            <i />
            <span>{screens[index].host}</span>
          </div>
          <div className="cslab-screen">
            {screens.map((s, i) => (
              <Image
                key={s.src}
                src={s.src}
                alt={i === index ? s.alt : ""}
                fill
                priority={i === 0}
                sizes="(min-width: 1550px) 620px, (min-width: 1024px) 40vw, (min-width: 768px) 60vw, (min-width: 566px) 520px, 92vw"
                data-on={i === index ? "" : undefined}
                className="cslab-image"
              />
            ))}
            {/* Remounts on every change, so the glass glint runs once each time. */}
            {index > 0 && <span key={index} aria-hidden="true" className="cslab-glass" />}
          </div>
        </div>
      </div>
      <span aria-hidden="true" className="cslab-shadow" />
    </div>
  );
}
