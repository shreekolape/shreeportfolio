/** A chrome-ice approval stamp (LIVE, LAUNCHED, RECEIVED …). */
export function Stamp({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span data-stamp="" className={`stamp chrome-ice ${className}`}>
      <span className="stamp-face">{label}</span>
    </span>
  );
}
