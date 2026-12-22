/**
 * Extra Japanese break points between Latin words and Japanese words.
 * BudouX can keep NFTコレクション together; a narrow line can then split
 * コレクション. Breaking at the script change keeps the Japanese word whole.
 */
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
const LATIN = /[A-Za-z0-9]/;

export function splitAtScriptBoundaries(phrase) {
  const parts = [];
  let current = "";
  let previous = "";
  for (const char of phrase) {
    const kind = LATIN.test(char) ? "latin" : JAPANESE.test(char) ? "japanese" : "other";
    if (current && previous && kind !== "other" && previous !== "other" && kind !== previous) {
      parts.push(current);
      current = char;
    } else {
      current += char;
    }
    if (kind !== "other") previous = kind;
  }
  if (current) parts.push(current);
  return parts;
}

export function phrasePieces(parser, text) {
  return parser.parse(text).flatMap((phrase) => splitAtScriptBoundaries(phrase));
}
