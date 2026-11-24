/** A section's mono label: "Selected work · 04 projects". */
export function countLabel(label: string, count: number, word: string): string {
  return `${label} · ${String(count).padStart(2, "0")} ${word}`;
}
