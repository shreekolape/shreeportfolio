/** A section's count, shown at the right of its head: "04 projects". */
export function countLabel(count: number, word: string): string {
  return `${String(count).padStart(2, "0")} ${word}`;
}
