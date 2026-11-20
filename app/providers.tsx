"use client";

import type { ReactNode } from "react";
import { MotionPrefsProvider } from "@/providers/MotionPrefsProvider";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { SoundProvider } from "@/providers/SoundProvider";
import { TransitionProvider } from "@/providers/TransitionProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionPrefsProvider>
      <SmoothScrollProvider>
        <SoundProvider>
          <TransitionProvider>{children}</TransitionProvider>
        </SoundProvider>
      </SmoothScrollProvider>
    </MotionPrefsProvider>
  );
}
