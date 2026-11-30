/**
 * The star mark: a four-point concave star in chrome. `StarDefs` holds the
 * symbol once per page (in the root layout); `Star` uses it anywhere.
 */
export function StarDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="pointer-events-none absolute">
      <defs>
        <linearGradient id="chromeG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9fb0bf" />
          <stop offset=".22" stopColor="#f6f2ec" />
          <stop offset=".4" stopColor="#7f8fa0" />
          <stop offset=".55" stopColor="#ead2c6" />
          <stop offset=".7" stopColor="#9cc3d0" />
          <stop offset=".85" stopColor="#f3eee8" />
          <stop offset="1" stopColor="#ad9fc4" />
        </linearGradient>
        <symbol id="star" viewBox="0 0 100 100">
          <path d="M50 0C53 38 62 47 100 50C62 53 53 62 50 100C47 62 38 53 0 50C38 47 47 38 50 0Z" fill="url(#chromeG)" />
        </symbol>
      </defs>
    </svg>
  );
}

/** The star itself, 1em square by default. Decorative. */
export function Star({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`star ${className}`}>
      <use href="#star" />
    </svg>
  );
}
