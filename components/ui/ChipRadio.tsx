"use client";

/**
 * The chip as a radio choice: a hairline pill until chosen, then solid
 * ink. With `onClear`, choosing it again clears it, so an
 * optional choice can be undone. `label` is shown instead of the value when given.
 */
export function ChipRadio({
  name,
  value,
  label,
  checked,
  disabled,
  onSelect,
  onClear,
  onBlur,
}: {
  name: string;
  value: string;
  label?: string;
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
  onClear?: () => void;
  onBlur?: () => void;
}) {
  return (
    <label className="chip chip-radio" data-on={checked ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        onClick={() => checked && onClear?.()}
        onBlur={onBlur}
        disabled={disabled}
        className="sr-only"
      />
      <span aria-hidden="true" className="chip-dot" />
      <span>{label ?? value}</span>
    </label>
  );
}
