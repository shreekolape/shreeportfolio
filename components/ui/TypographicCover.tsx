/**
 * A deliberate cover for a project with no screenshot yet: the title in the
 * display face over a blueprint panel, with an optional annotation line.
 * Same frame and aspect as MediaFrame, so layouts don't shift.
 */
export function TypographicCover({
  title,
  subtitle,
  aspect = "16 / 10",
  className,
}: {
  title: string;
  subtitle?: string;
  aspect?: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={subtitle ? `${title} — ${subtitle}` : title}
      className={["relative overflow-hidden rounded-xl border border-line-strong bg-paper-deep", className]
        .filter(Boolean)
        .join(" ")}
      style={{
        aspectRatio: aspect,
        backgroundImage:
          "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
        backgroundSize: "var(--grid-minor) var(--grid-minor)",
      }}
    >
      <div className="absolute inset-0 flex flex-col justify-end p-[8%]">
        <span aria-hidden="true" className="mb-[4%] h-px w-12 bg-ink" />
        <span className="t-h2 font-display font-bold text-ink">{title}</span>
        {subtitle && <span className="t-mono mt-[3%] text-muted">{subtitle}</span>}
      </div>
    </div>
  );
}
