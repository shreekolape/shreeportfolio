"use client";

import { useEffect, useRef } from "react";
import { useMotionPrefs } from "@/providers/MotionPrefsProvider";

/**
 * A muted video loop that plays only while it is on screen. Nothing is
 * downloaded until then; under reduced motion (and without JavaScript) it
 * stays on its poster. The frame crops the recording's scrollbar.
 */
export function LoopVideo({ src, poster, label, className = "" }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotionPrefs();

  useEffect(() => {
    const video = ref.current;
    if (!video || reducedMotion) return;
    // React doesn't always reflect `muted`, and browsers only autoplay muted video.
    video.muted = true;
    const io = new IntersectionObserver(
      ([e]) => {
        // A rejected play() (data saver, autoplay blocked) leaves the poster up.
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
      <video ref={ref} muted loop playsInline preload="none" poster={poster} src={src} aria-label={label} tabIndex={-1} disablePictureInPicture />
    </span>
  );
}
