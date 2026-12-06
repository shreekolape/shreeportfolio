"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

/**
 * A muted video loop that plays only while it is on screen. Nothing of the
 * video is downloaded until then. The poster is a lazy, optimised image under
 * the video (a `poster` attribute would download straight away), so under
 * reduced motion and without JavaScript the still is what shows. The frame
 * crops the recording's scrollbar.
 */
export function LoopVideo({
  src,
  poster,
  label,
  className = "",
  sizes = "(min-width: 64rem) 50vw, 100vw",
  priority,
}: {
  src: string;
  poster: string;
  label: string;
  className?: string;
  sizes?: string;
  /** Above the fold: load the still with the page. */
  priority?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotionPrefs();

  useEffect(() => {
    const video = ref.current;
    if (!video || reducedMotion) return;
    // React doesn't always reflect `muted`, and browsers only autoplay muted video.
    video.muted = true;
    const io = new IntersectionObserver(
      ([e]) => {
        // A rejected play() (data saver, autoplay blocked) leaves the still up.
        if (e.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => {
      io.disconnect();
      video.pause();
    };
  }, [reducedMotion]);

  return (
    <span className={`loop-video ${className}`}>
      <span className="loop-poster" aria-hidden="true">
        <Image src={poster} alt="" fill sizes={sizes} priority={priority} className="object-cover object-left-top" />
      </span>
      <video ref={ref} muted loop playsInline preload="none" src={src} aria-label={label} tabIndex={-1} disablePictureInPicture />
    </span>
  );
}
