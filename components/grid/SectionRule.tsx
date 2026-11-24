/**
 * A section boundary: a hairline across the content width, with small +
 * registration marks where major grid lines meet it (every quarter of the
 * columns, plus the right edge).
 */
export function SectionRule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`wrap ${className}`}>
      <div className="relative border-t border-line">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="reg-mark" style={{ left: `calc(${i} * (100% + var(--gutter)) / 4)` }} />
        ))}
        <span className="reg-mark" style={{ left: "100%" }} />
      </div>
    </div>
  );
}
