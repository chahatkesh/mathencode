/** Stored instructions are bullet points. Older tests kept one string. */
export function instructionPoints(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item !== "string") return [];
      const trimmed = item.trim();
      if (!trimmed) return [];
      if (!/\n/.test(trimmed)) return [trimmed];
      return trimmed.split(/\n+/).map(cleanLegacyLine).filter(Boolean);
    });
  }
  if (typeof value !== "string") return [];
  return value.split(/\n+/).map(cleanLegacyLine).filter(Boolean);
}

function cleanLegacyLine(line: string) {
  return line.replace(/^[-•*]\s*/, "").trim();
}
