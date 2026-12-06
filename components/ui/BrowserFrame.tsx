import type { ReactNode, Ref } from "react";

/**
 * A screenshot in a thin browser frame: three dots and a mono hostname in the
 * bar, then a 16:9 body. `bodyRef` is the body, e.g. for the zoom into a case study.
 */
export function BrowserFrame({
  host,
  children,
  bodyRef,
  className = "",
}: {
  host?: string;
  children: ReactNode;
  bodyRef?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return (
    <div className={`browser-frame ${className}`}>
      <div aria-hidden="true" className="browser-bar">
        <span className="browser-dots">
          <i />
          <i />
          <i />
        </span>
        {host && <span className="t-mono normal-case text-muted">{host}</span>}
      </div>
      <div ref={bodyRef} className="browser-body">
        {children}
      </div>
    </div>
  );
}

/** "https://www.vivin.shop/" → "vivin.shop". */
export function hostname(url: string | null): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}
