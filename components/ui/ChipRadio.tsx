"use client";

/**
 * The chip as a radio choice: a wireframe until chosen, then live (chrome-ice
 * border, neon dot). With `onClear`, choosing it again clears it, so an
 * optional choice can be undone.
 */
export function ChipRadio({
  name,
  value,
  checked,
  onSelect,
  onClear,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  onClear?: () => void;
}) {
  return (
    <label className="chip chip-radio" data-on={checked ? "" : undefined}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        onClick={() => checked && onClear?.()}
        data-sound=""
        className="sr-only"
      />
      <span aria-hidden="true" className="chip-dot" />
      <span>{value}</span>
    </label>
  );
}
