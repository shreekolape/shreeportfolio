import { caseStudyLabels as L } from "@/content/labels";
import type { Challenge } from "@/content/types";

const NUMERALS = ["①", "②", "③", "④", "⑤"];

/** Numbered callouts on the hero drawing, with leader lines to the part of the page each challenge is about. */
export function Callouts({ challenges }: { challenges: readonly Challenge[] }) {
  const items = challenges.flatMap((c, i) => (c.callout ? [{ ...c, callout: c.callout, n: i + 1 }] : []));
  if (!items.length) return null;
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="callout-lines">
        {items.map(({ callout: c, n }) => (
          <g key={n} data-callout={n}>
            <line x1={c.x} y1={c.y} x2={c.toX} y2={c.toY} className="callout-halo" />
            <line x1={c.x} y1={c.y} x2={c.toX} y2={c.toY} />
          </g>
        ))}
      </svg>
      {items.map(({ callout: c, n, title }) => (
        <span key={n}>
          <i aria-hidden="true" className="callout-end" style={{ left: `${c.toX}%`, top: `${c.toY}%` }} />
          <a
            href={`#challenge-${n}`}
            data-callout={n}
            aria-label={`${L.challenge} ${n}: ${title}`}
            className="callout"
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
          >
            <span aria-hidden="true" data-numeral={NUMERALS[n - 1]}>
              {n}
            </span>
          </a>
        </span>
      ))}
    </>
  );
}
