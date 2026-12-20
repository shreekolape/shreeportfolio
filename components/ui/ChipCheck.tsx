"use client";

/**
 * The chip as a checkbox: the radio chip's look (hairline pill, then an ink
 * border and a filled dot when on), for choices that can be combined.
 */
export function ChipCheck({
  name,
  value,
  label,
  checked,
  disabled,
  onToggle,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: (checked: boolean) => void;
}) {
  return (
    <label className="chip chip-radio" data-on={checked ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onToggle(e.target.checked)}
        disabled={disabled}
        className="sr-only"
      />
      <span aria-hidden="true" className="chip-dot" />
      <span>{label}</span>
    </label>
  );
}
