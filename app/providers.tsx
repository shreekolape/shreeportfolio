"use client";

import type { ReactNode } from "react";
import { MotionPrefsProvider } from "@/providers/MotionPrefsProvider";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { TransitionProvider } from "@/providers/TransitionProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionPrefsProvider>
      <SmoothScrollProvider>
        <TransitionProvider>{children}</TransitionProvider>
      </SmoothScrollProvider>
    </MotionPrefsProvider>
  );
}
