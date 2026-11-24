"use client";

import { useState } from "react";
import { home } from "@/content/home";
import { Chip } from "@/components/ui/Chip";

const KEY = "sk-dial-hint";
const pad = (n: number) => String(n).padStart(2, "0");

function hintDismissed(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The Dial's control bar: previous / next, a counter, a thin progress line and
 * (on the dial itself) a hint that fades out after the first interaction. Only
 * rendered in the browser, so it can read sessionStorage straight away.
 */
export function DialControls({
  active,
  total,
  title,
  touched,
  hint,
  onStep,
}: {
  active: number;
  total: number;
  title: string;
  /** The visitor has turned the dial. */
  touched: boolean;
  hint: boolean;
  onStep: (d: number) => void;
}) {
  const t = home.whatIDo.controls;
  const [dismissed] = useState(hintDismissed);

  return (
    <div className="dial-bar">
      <div className="flex items-center gap-6">
        <Chip variant="link" onClick={() => onStep(-1)} label="←" aria-label={t.previous} off={active === 0} />
        <p className="t-mono tabular-nums text-ink" aria-live="polite">
          {pad(active + 1)} / {pad(total)}
          <span className="sr-only"> {title}</span>
        </p>
        <Chip variant="link" onClick={() => onStep(1)} label="→" aria-label={t.next} off={active === total - 1} />
      </div>
      <div aria-hidden="true" className="dial-progress">
        <span style={{ transform: `scaleX(${(active + 1) / total})` }} />
      </div>
      {hint && !dismissed && <Chip label={t.hint} className={`dial-hint ${touched ? "opacity-0" : ""}`} />}
    </div>
  );
}

/** Remembers, for this session, that the visitor knows how to turn the dial. */
export function rememberDialHint() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // Storage blocked: the hint simply shows again next time.
  }
}
