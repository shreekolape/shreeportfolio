"use client";

import { workPage } from "@/content/labels";
import type { ProjectFilter } from "@/content/types";

/**
 * Filters as CAD layers: a floating panel with an eye and a checkbox per
 * layer. A project is shown while any of its layers is on, exactly as an
 * object would be in design software.
 */
export function LayersPanel({
  layers,
  on,
  onChange,
  shown,
  total,
}: {
  layers: readonly ProjectFilter[];
  on: ReadonlySet<ProjectFilter>;
  onChange: (next: ReadonlySet<ProjectFilter>) => void;
  shown: number;
  total: number;
}) {
  const all = layers.every((l) => on.has(l));
  const rows = [
    { name: workPage.layersAll, checked: all, toggle: () => onChange(new Set(all ? [] : layers)) },
    ...layers.map((l) => ({
      name: l as string,
      checked: on.has(l),
      toggle: () => {
        const next = new Set(on);
        if (!next.delete(l)) next.add(l);
        onChange(next);
      },
    })),
  ];

  return (
    <fieldset className="layers">
      <legend className="sr-only">{workPage.filtersLabel}</legend>
      <p aria-hidden="true" className="t-mono border-b border-line px-3 py-2 text-ink">
        {workPage.layersTitle}
      </p>
      {rows.map((r) => (
        <label key={r.name} className="layer-row">
          <svg aria-hidden="true" viewBox="0 0 20 14" width="18" height="13" fill="none" stroke="currentColor" strokeWidth="1.2" className={r.checked ? "text-accent" : "text-muted"}>
            <path d="M1 7c3-4.4 6-6 9-6s6 1.6 9 6c-3 4.4-6 6-9 6s-6-1.6-9-6z" />
            {r.checked ? <circle cx="10" cy="7" r="2.6" /> : <path d="M3 13L17 1" />}
          </svg>
          <span className="flex-1">{r.name}</span>
          <input type="checkbox" checked={r.checked} onChange={r.toggle} data-sound="" className="layer-box" />
        </label>
      ))}
      <p role="status" className="t-mono border-t border-line px-3 py-2 text-muted">
        {shown} {workPage.countOf} {total} {workPage.countShown}
      </p>
    </fieldset>
  );
}
