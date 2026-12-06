import { GridDebug } from "./GridDebug";

/** The blueprint's major lines: the sheet's real column edges, fixed behind every page. */
export function GridColumns() {
  return (
    <div aria-hidden="true" className="grid-columns">
      <div className="wrap h-full">
        <div className="sheet cols-only h-full">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
      {process.env.NODE_ENV === "development" && <GridDebug />}
    </div>
  );
}
