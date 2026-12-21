const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

export type RichPart =
  | { kind: "text"; text: string }
  | { kind: "strong"; text: string }
  | { kind: "em"; text: string }
  | { kind: "link"; text: string; href: string };

/** Split marked copy into plain pieces. Markers never stay in the visible text. */
export function richParts(text: string): RichPart[] {
  const parts: RichPart[] = [];
  for (const part of text.split(TOKEN)) {
    if (part === "") continue;
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      parts.push({ kind: "strong", text: part.slice(2, -2) });
      continue;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      parts.push({ kind: "em", text: part.slice(1, -1) });
      continue;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      parts.push({ kind: "link", text: link[1], href: link[2] });
      continue;
    }
    parts.push({ kind: "text", text: part });
  }
  return parts;
}

/** Visible text after markers are removed. */
export function richPlain(text: string): string {
  return richParts(text)
    .map((part) => part.text)
    .join("");
}
