import { BIP39_ENGLISH } from "./bip39English";

/**
 * The one detector for a pasted seed phrase or private key.
 * The quick check and the link check both call this, before any network request.
 * This is not a wallet. It does not store the text, and it does not derive a key.
 */

/** A pasted phrase is one of these lengths, the sizes wallets actually use. */
const SEED_LENGTHS = [12, 15, 18, 21, 24] as const;

/** Words a sentence needs. A word list of names does not. */
const SENTENCE_WORDS = new Set([
  "the",
  "and",
  "you",
  "your",
  "this",
  "that",
  "for",
  "with",
  "have",
  "was",
  "are",
  "not",
  "but",
  "they",
  "from",
  "will",
  "can",
  "please",
  "click",
  "link",
  "account",
  "wallet",
  "message",
  "send",
  "help",
  "just",
  "been",
  "what",
  "when",
  "who",
  "how",
  "why",
  "her",
  "his",
  "our",
  "out",
  "now",
  "get",
]);

export function looksLikeSecret(raw: string): boolean {
  return hasPrivateKey(raw) || looksLikeSeed(raw);
}

/** Seed phrases only. The signing box uses this, then its own private-key rule. */
export function looksLikeSeedPhrase(raw: string): boolean {
  return looksLikeSeed(raw);
}

function hasPrivateKey(text: string): boolean {
  return /(?:^|[^0-9a-fA-F])(?:0x|0X)?[0-9a-fA-F]{64}(?![0-9a-fA-F])/.test(text);
}

function looksLikeSeed(text: string): boolean {
  const chunks = [text, ...text.split(/\n+/)];
  if (chunks.some((chunk) => isSeedChunk(chunk.trim()))) return true;
  // A real phrase pasted into a longer note is still a phrase.
  const words = text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 3);
  for (const size of SEED_LENGTHS) {
    for (let index = 0; index + size <= words.length; index += 1) {
      const window = words.slice(index, index + size);
      if (window.every((word) => BIP39_ENGLISH.has(word))) return true;
    }
  }
  return false;
}

function isSeedChunk(chunk: string): boolean {
  if (!chunk || /[^a-zA-Z\s]/.test(chunk)) return false;
  const words = chunk.toLowerCase().split(/\s+/).filter(Boolean);
  if (!SEED_LENGTHS.includes(words.length as (typeof SEED_LENGTHS)[number])) return false;
  if (!words.every((word) => /^[a-z]{3,8}$/.test(word))) return false;
  if (words.every((word) => BIP39_ENGLISH.has(word))) return true;
  return words.every((word) => !SENTENCE_WORDS.has(word));
}
