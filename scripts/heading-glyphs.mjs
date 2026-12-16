/**
 * Characters that Japanese headings actually draw.
 * The check-result verdicts are h3s, but they stay in the body font, so
 * checker.resultTitle.* is intentionally left out.
 */
const H3_BLOCKS = [
  "faq.sections[0].blocks[1].text",
  "faq.sections[0].blocks[4].text",
  "faq.sections[2].blocks[2].text",
  "faq.sections[2].blocks[6].text",
  "faq.sections[3].blocks[3].text",
  "faq.sections[3].blocks[5].text",
];

const EXTRA_KEYS = ["brand.name", "walk.yours", "paths.statusSoon"];

export function isHeadingKey(key) {
  if (EXTRA_KEYS.includes(key) || H3_BLOCKS.includes(key)) return true;
  return key.endsWith(".title");
}

export function headingText(dict) {
  return Object.entries(dict)
    .filter(([key]) => isHeadingKey(key))
    .map(([, value]) => value)
    .join("");
}

export function unicodeRange(text) {
  const codes = [...new Set([...text].map((char) => char.codePointAt(0)))].sort(
    (a, b) => a - b,
  );
  if (codes.length === 0) return "";
  const parts = [];
  let start = codes[0];
  let prev = codes[0];
  const push = (from, to) => {
    const hex = (n) => n.toString(16).toUpperCase();
    parts.push(from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`);
  };
  for (const code of codes.slice(1)) {
    if (code === prev + 1) prev = code;
    else {
      push(start, prev);
      start = prev = code;
    }
  }
  push(start, prev);
  return parts.join(", ");
}
