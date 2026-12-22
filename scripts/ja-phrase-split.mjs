/**
 * Japanese phrase breaks for narrow screens.
 * BudouX marks ordinary phrase boundaries. These extra rules keep English
 * labels, parenthetical notes, のために, and a final 人。 from splitting.
 */
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
const LATIN = /[A-Za-z0-9]/;
const PAREN = /（[^）]*）|\([^)]*\)/g;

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

function splitPlain(parser, text) {
  if (!text) return [];
  return parser.parse(text).flatMap((phrase) => splitAtScriptBoundaries(phrase));
}

function isOrphan(piece) {
  return /^[\u3040-\u30ff\u3400-\u9fff][。．、！？]?$/.test(piece);
}

function shouldGlue(previous, next) {
  if (/[（(]$/.test(previous)) return true;
  if (/^[）)]/.test(next)) return true;
  if (/の$/.test(previous) && /^ため/.test(next)) return true;
  // Keep a counted phrase such as 33 団体 from splitting at the space.
  if (/^\d+\s$/.test(previous) && /^団体/.test(next)) return true;
  if (isOrphan(next)) return true;
  return false;
}

function gluePieces(pieces) {
  const out = [];
  for (const piece of pieces) {
    if (!piece) continue;
    const previous = out[out.length - 1];
    if (previous && shouldGlue(previous, piece)) out[out.length - 1] = previous + piece;
    else out.push(piece);
  }
  return out;
}

export function phrasePieces(parser, text) {
  const pieces = [];
  let last = 0;
  for (const match of text.matchAll(PAREN)) {
    if (match.index > last) pieces.push(...splitPlain(parser, text.slice(last, match.index)));
    pieces.push(match[0]);
    last = match.index + match[0].length;
  }
  if (last < text.length) pieces.push(...splitPlain(parser, text.slice(last)));
  return gluePieces(pieces);
}

export function pieceNeedsKeep(piece) {
  if (/\S\s+\S/.test(piece)) return true;
  // Browsers may still break after a closing quote, bracket, or comma, which
  // can separate 「移行」 from のために or leave と alone on the next line.
  return /[」』）)、][^\s]/.test(piece);
}
