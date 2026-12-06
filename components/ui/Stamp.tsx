/** An approval stamp (LIVE, LAUNCHED, RECEIVED …): ink on paper. */
export function Stamp({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span data-stamp="" className={`stamp ${className}`}>
      <span className="stamp-face">{label}</span>
    </span>
  );
}
