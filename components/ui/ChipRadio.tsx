"use client";

/**
 * The chip as a radio choice: a hairline pill until chosen, then solid
 * ink. With `onClear`, choosing it again clears it, so an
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
       
        className="sr-only"
      />
      <span aria-hidden="true" className="chip-dot" />
      <span>{value}</span>
    </label>
  );
}
