import { looksLikeSecret } from "./secrets";

/**
 * Browser-only warning signs for a pasted link or message.
 * No network, no storage, and no verdict that something is safe.
 * A pasted seed phrase or private key is refused by looksLikeSecret,
 * the same detector the quick check uses, before any other sign is scored.
 */

export { looksLikeSecret };

export const FINDING_CODES = [
  "notHttps",
  "punycode",
  "mixedScript",
  "lookAlike",
  "ipHost",
  "shortener",
  "longSubdomain",
  "riskyWord",
  "asksSecret",
  "verifyWallet",
  "urgency",
  "prize",
  "supportFirst",
  "quantumMigration",
  "deepfake",
  "signClaim",
  "moveFunds",
  "remoteApp",
  "stockOffer",
  "fxTrap",
  "memeTrap",
] as const;

export type FindingCode = (typeof FINDING_CODES)[number];

/** Checklist order: the thing that can empty a wallet, then the link tricks. */
export const CHECKLIST_ORDER: readonly FindingCode[] = [
  "asksSecret",
  "verifyWallet",
  "supportFirst",
  "quantumMigration",
  "deepfake",
  "signClaim",
  "stockOffer",
  "fxTrap",
  "memeTrap",
  "urgency",
  "prize",
  "moveFunds",
  "remoteApp",
  "notHttps",
  "lookAlike",
  "punycode",
  "mixedScript",
  "ipHost",
  "shortener",
  "longSubdomain",
  "riskyWord",
];

export type Finding = {
  code: FindingCode;
  /** The link the sign was found on, when the paste has one. */
  target?: string;
};

export type ScamResult =
  | { kind: "empty" }
  | { kind: "secret" }
  | { kind: "clear" }
  | { kind: "warnings"; findings: Finding[] };

/**
 * Sites this guide sends people to, plus the wallet names already on that list.
 * Subdomains count: app.safe.global is covered by safe.global.
 *
 * GitHub is linked for source code and is left off. Adding github.com would
 * treat github.io, GitHub's own pages host, as a look-alike. origin.cursor.com
 * is the repository, not a wallet or a help site.
 * "safe" is also an ordinary word, so its look-alike rule is narrower.
 */
const NAMED_OFFICIAL = [
  "coinbase.com",
  "metamask.io",
  "ethereum.org",
  "base.org",
  "uniswap.org",
  "phantom.com",
  "ledger.com",
  "trezor.io",
  "binance.com",
  "kraken.com",
  "safe.global",
  "soliditylang.org",
  "ethresear.ch",
  "nist.gov",
  "ftc.gov",
  "ic3.gov",
];

/** Words that, next to "safe", are how a fake Safe site introduces itself. */
const SAFE_COMPANIONS = new Set([
  "global",
  "wallet",
  "support",
  "login",
  "secure",
  "verify",
  "official",
]);

const SHORTENERS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
  "tiny.cc",
  "bit.do",
  "rebrand.ly",
  "short.io",
  "t.ly",
  "v.gd",
  "clck.ru",
  "adf.ly",
  "shorturl.at",
];

const RISKY_WORDS = [
  "claim",
  "airdrop",
  "verify",
  "sync",
  "validate",
  "recovery",
  "wallet-connect",
  "walletconnect",
  "giveaway",
  "bonus",
];

const SECRET_PHRASES = [
  "seed phrase",
  "seed words",
  "recovery words",
  "recovery phrase",
  "private key",
  "secret key",
  "secret phrase",
  "mnemonic",
  "12 words",
  "24 words",
  "twelve words",
  "twenty four words",
  "twenty-four words",
  "frase de recuperación",
  "clave privada",
  "助记词",
  "私钥",
  "सीड फ्रेज़",
  "प्राइवेट की",
  "عبارة الاسترداد",
  "المفتاح الخاص",
  "frase de recuperação",
  "chave privada",
  "phrase secrète de récupération",
  "clé privée",
  "シードフレーズ",
  "秘密鍵",
];

const CONFUSABLES: Record<string, string> = {
  "\u0430": "a",
  "\u0435": "e",
  "\u043e": "o",
  "\u0440": "p",
  "\u0441": "c",
  "\u0443": "y",
  "\u0445": "x",
  "\u0456": "i",
  "\u0458": "j",
  "\u04bb": "h",
  "\u0501": "d",
  "\u051b": "q",
  "\u0455": "s",
  "\u04cf": "l",
  "\u0261": "g",
  "\u03bf": "o",
  "\u03b1": "a",
  "\u03b5": "e",
  "\u03b9": "i",
  "\u03ba": "k",
  "\u03bd": "v",
  "\u03c1": "p",
  "\u03c4": "t",
  "\u03c5": "u",
  "\u03c7": "x",
};

const URGENCY =
  /\b(24 hours|48 hours|72 hours|act now|right now|immediately|urgent|account (?:is |will be |has been )?suspended|limited time|last chance|expires?|within \d+ hours|lose your (?:account|funds|crypto|money))\b/i;
const PRIZE =
  /\b(airdrop|giveaway|you(?:'ve| have) won|winner|prize|double your|doubling|free (?:eth|ether|bitcoin|btc|crypto|tokens?)|claim your|bonus)\b/i;
const SUPPORT =
  /\b(?:customer support|support team|official support|support here|(?:this is|i am|i'm|we are|we're)\s+(?:\w+\s+){0,4}support|from support|contacting you)\b/i;
const MOVE_FUNDS =
  /\b(?:safe wallet|secure wallet|move your (?:funds|crypto|tokens|coins|money)|transfer your (?:funds|crypto|tokens|coins|money)|send your (?:funds|crypto|tokens|money) to)\b/i;
const REMOTE =
  /\b(?:anydesk|teamviewer|share your screen|screen share|remote access|install (?:this|the|our) (?:app|software|program)|download (?:this|the|our) (?:app|software|file))\b/i;
const VERIFY_WALLET =
  /\b(?:verify|sync|validate|confirm|connect)\b(?:\W+\w+){0,5}\W+\bwallet\b|\bwallet\b(?:\W+\w+){0,5}\W+\b(?:verify|sync|validate|connect)\b/i;
const QUANTUM_MIGRATION =
  /\b(?:post[-\s]?quantum|quantum)\b[\s\S]{0,48}\b(?:migrat\w*|upgrade|update)\b|\b(?:migrat\w*|upgrade|update)\b[\s\S]{0,48}\b(?:post[-\s]?quantum|quantum)\b|\b(?:upgrade|migrate) your wallet(?: now)?\b|\bquantum migration\b/i;
const DEEPFAKE =
  /\b(?:deepfakes?|deep fakes?|voice clones?|voice-clone|cloned voice|synthetic voice|ai voice)\b|\bfamily emergency\b|\b(?:this is|it's|it is) your (?:son|daughter|mom|dad|mother|father|boss|manager)\b|\byour (?:boss|manager) (?:asked|needs|wants)\b/i;
const SIGN_CLAIM =
  /\bsign\b[\s\S]{0,40}\b(?:claim|airdrop|refund|reward)\b|\b(?:claim|airdrop|refund|reward)\b[\s\S]{0,40}\bsign\b/i;
const STOCK_OFFER =
  /\bpre[-\s]?ipo\b|\btokeni[sz]ed stocks?\b|\btokeni[sz]ed shares?\b|\b(?:buy|buying) (?:shares|stocks?) before (?:the )?ipo\b/i;
const FX_TRAP =
  /\b(?:currency|fx|forex) arbitrage\b|\bguaranteed\b[\s\S]{0,48}\b(?:arbitrage|fx profit|forex profit|currency profit)\b|\b(?:no memo (?:is )?(?:needed|required)|memo (?:is )?not (?:needed|required)|skip the memo|you do not need a memo|you don't need a memo)\b/i;
const MEME_TRAP =
  /\bhoney\s?pots?\b|\bfake (?:claim|airdrop)\b|\bclaim (?:your |the )?(?:meme\s?coins?|memecoins?)\b|\b(?:cannot|can't|can not|unable to) sell\b[\s\S]{0,48}\b(?:meme\s?coins?|memecoins?|tokens?|coins?)\b|\b(?:meme\s?coins?|memecoins?|tokens?)\b[\s\S]{0,48}\b(?:cannot|can't|can not|unable to) sell\b/i;

/**
 * A clearly marked sample, not a real alert.
 * It does not open with a shout such as "URGENT", so a glance cannot
 * mistake the example for a warning from this site.
 */
export const MIGRATION_EXAMPLE =
  "Sample fake message: Please upgrade your wallet today for a post-quantum migration. This is support. Connect your wallet and sign to claim your refund.";

export function officialDomains(): readonly string[] {
  return [...NAMED_OFFICIAL, siteHost()];
}

export function checkScam(raw: string): ScamResult {
  const text = raw.trim();
  if (!text) return { kind: "empty" };
  if (looksLikeSecret(text)) return { kind: "secret" };

  const findings = parseLink(text)
    ? linkFindings(text)
    : [...messageFindings(text), ...extractLinks(text).flatMap((link) => linkFindings(link))];
  const unique = dedupe(findings);
  if (unique.length === 0) return { kind: "clear" };
  return { kind: "warnings", findings: unique };
}

/** Decode a punycode hostname so look-alike letters can be compared. */
export function decodeHostName(hostname: string): string {
  return hostname
    .split(".")
    .map((label) => (label.startsWith("xn--") ? decodePunycode(label.slice(4)) : label))
    .join(".");
}

function siteHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://quantum-safe-switch.example";
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return "quantum-safe-switch.example";
  }
}

function asksForSecret(text: string): boolean {
  const lower = text.toLowerCase();
  return SECRET_PHRASES.some((phrase) => lower.includes(phrase.toLowerCase()));
}

function messageFindings(text: string): Finding[] {
  const findings: Finding[] = [];
  if (asksForSecret(text)) findings.push({ code: "asksSecret" });
  if (VERIFY_WALLET.test(text)) findings.push({ code: "verifyWallet" });
  if (URGENCY.test(text)) findings.push({ code: "urgency" });
  if (PRIZE.test(text)) findings.push({ code: "prize" });
  if (SUPPORT.test(text)) findings.push({ code: "supportFirst" });
  if (QUANTUM_MIGRATION.test(text)) findings.push({ code: "quantumMigration" });
  if (DEEPFAKE.test(text)) findings.push({ code: "deepfake" });
  if (SIGN_CLAIM.test(text)) findings.push({ code: "signClaim" });
  if (MOVE_FUNDS.test(text)) findings.push({ code: "moveFunds" });
  if (REMOTE.test(text)) findings.push({ code: "remoteApp" });
  if (STOCK_OFFER.test(text)) findings.push({ code: "stockOffer" });
  if (FX_TRAP.test(text)) findings.push({ code: "fxTrap" });
  if (MEME_TRAP.test(text)) findings.push({ code: "memeTrap" });
  return findings;
}

function extractLinks(text: string): string[] {
  const found = text.match(/(?:https?:\/\/|www\.)[^\s<>"'`]+/gi) ?? [];
  return found.map((link) => link.replace(/[),.;:!?]+$/g, ""));
}

function parseLink(input: string): { url: URL; https: boolean } | null {
  const raw = input.trim();
  if (!raw || /\s/.test(raw)) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
  let url: URL;
  try {
    url = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname;
  if (!hasScheme && !host.includes(".") && !isIpHost(host)) return null;
  if (hasScheme && url.protocol !== "http:" && url.protocol !== "https:") {
    return { url, https: false };
  }
  return { url, https: hasScheme && url.protocol === "https:" };
}

function linkFindings(raw: string): Finding[] {
  const parsed = parseLink(raw);
  if (!parsed) return [];
  const { url, https } = parsed;
  const ascii = url.hostname.toLowerCase().replace(/\.$/, "");
  const unicode = safeDecode(ascii);
  const folded = foldHost(unicode);
  const target = raw.trim();
  const findings: Finding[] = [];
  const push = (code: FindingCode) => findings.push({ code, target });

  if (!https) push("notHttps");
  if (isIpHost(ascii)) {
    push("ipHost");
    return findings;
  }
  if (isShortener(ascii)) push("shortener");
  if (ascii.split(".").some((label) => label.startsWith("xn--"))) push("punycode");
  if (/[^\u0000-\u007f]/.test(unicode)) push("mixedScript");

  const official = isOfficialHost(ascii);
  if (!official && (isOfficialHost(folded) || isLookAlike(folded))) push("lookAlike");
  if (!official && isLongSubdomain(folded)) push("longSubdomain");
  if (!official && hasRiskyWord(folded, url)) push("riskyWord");
  return findings;
}

function safeDecode(hostname: string): string {
  try {
    return decodeHostName(hostname);
  } catch {
    return hostname;
  }
}

function foldHost(host: string): string {
  let out = "";
  for (const char of host.normalize("NFKC").toLowerCase()) {
    out += CONFUSABLES[char] ?? char;
  }
  return out;
}

function isOfficialHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return officialDomains().some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function isShortener(hostname: string): boolean {
  return SHORTENERS.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

function isIpHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "");
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
}

function isLongSubdomain(hostname: string): boolean {
  const parts = hostname.split(".").filter(Boolean);
  if (parts.length < 2) return false;
  const sub = parts.slice(0, -2).filter((label) => label !== "www");
  return sub.some((label) => label.length > 20) || sub.join(".").length > 30;
}

function hasRiskyWord(host: string, url: URL): boolean {
  const hay = `${host}${url.pathname}${url.search}`.toLowerCase();
  return RISKY_WORDS.some((word) =>
    new RegExp(`(?:^|[^a-z])${word}(?:[^a-z]|$)`).test(hay),
  );
}

function isLookAlike(foldedHost: string): boolean {
  const host = foldedHost.replace(/\.$/, "");
  if (isOfficialHost(host)) return false;
  for (const domain of officialDomains()) {
    if (domain === "safe.global") {
      if (isSafeLookAlike(host)) return true;
      continue;
    }
    const brand = domain.slice(0, domain.lastIndexOf("."));
    if (hostMentionsBrand(host, brand)) return true;
    if (brand.length >= 6 && !brand.includes("-")) {
      for (const segment of host.split(/[.-]/)) {
        if (segment && damerau(segment, brand) === 1) return true;
      }
    } else if (brand.includes("-")) {
      const distance = damerau(registrableName(host), brand);
      if (distance > 0 && distance <= 2) return true;
    }
  }
  return false;
}

/**
 * Safe's real name is short and ordinary, so a hyphenated "safe" is not enough.
 * A fake still has to use the name itself, smash it into "safeglobal",
 * mistype it on .global, or pair it with a wallet word.
 */
function isSafeLookAlike(host: string): boolean {
  const labels = host.split(".").filter(Boolean);
  const tld = labels[labels.length - 1] ?? "";
  if (labels.some((label) => label === "safe" || label === "safeglobal")) return true;
  if (tld === "global") {
    for (const label of labels) {
      if (label === "global") continue;
      if (isRepeatedLetterTypo(label, "safe") || isAdjacentSwap(label, "safe")) return true;
    }
  }
  for (const label of labels) {
    const parts = label.split("-");
    if (!parts.includes("safe")) continue;
    if (parts.some((part) => SAFE_COMPANIONS.has(part))) return true;
  }
  return false;
}

function isRepeatedLetterTypo(typo: string, brand: string): boolean {
  if (typo.length !== brand.length + 1) return false;
  for (let index = 0; index < brand.length; index += 1) {
    const doubled = brand.slice(0, index) + brand[index] + brand.slice(index);
    if (doubled === typo) return true;
  }
  return false;
}

function isAdjacentSwap(typo: string, brand: string): boolean {
  if (typo.length !== brand.length) return false;
  for (let index = 0; index < brand.length - 1; index += 1) {
    const swapped =
      brand.slice(0, index) + brand[index + 1] + brand[index] + brand.slice(index + 2);
    if (swapped === typo) return true;
  }
  return false;
}

function hostMentionsBrand(host: string, brand: string): boolean {
  const brandParts = brand.split("-");
  for (const label of host.split(".")) {
    if (label === brand) return true;
    const parts = label.split("-");
    if (brandParts.length === 1) {
      if (parts.includes(brand)) return true;
      if (brand.length >= 8 && label.includes(brand)) return true;
    } else {
      for (let index = 0; index + brandParts.length <= parts.length; index += 1) {
        const matches = brandParts.every((part, offset) => parts[index + offset] === part);
        if (matches) return true;
      }
    }
  }
  return false;
}

function registrableName(host: string): string {
  const parts = host.split(".").filter(Boolean);
  if (parts.length < 2) return host;
  return parts.slice(0, -1).slice(-1)[0] ?? host;
}

function damerau(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const width = b.length + 1;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(width).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}

function dedupe(findings: Finding[]): Finding[] {
  const seen = new Set<string>();
  const unique: Finding[] = [];
  for (const finding of findings) {
    const key = `${finding.code}\n${finding.target ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(finding);
  }
  return unique;
}

const PUNY_BASE = 36;
const PUNY_TMIN = 1;
const PUNY_TMAX = 26;
const PUNY_SKEW = 38;
const PUNY_DAMP = 700;
const PUNY_INITIAL_BIAS = 72;
const PUNY_INITIAL_N = 128;

function decodePunycode(input: string): string {
  const output: number[] = [];
  const delim = input.lastIndexOf("-");
  let cursor = 0;
  if (delim > 0) {
    for (let index = 0; index < delim; index += 1) output.push(input.charCodeAt(index));
    cursor = delim + 1;
  }
  let n = PUNY_INITIAL_N;
  let bias = PUNY_INITIAL_BIAS;
  let i = 0;
  while (cursor < input.length) {
    const oldi = i;
    let w = 1;
    for (let k = PUNY_BASE; ; k += PUNY_BASE) {
      if (cursor >= input.length) throw new Error("truncated punycode");
      const digit = decodeDigit(input.charCodeAt(cursor));
      cursor += 1;
      if (digit >= PUNY_BASE) throw new Error("bad punycode digit");
      i += digit * w;
      const t = k <= bias ? PUNY_TMIN : k >= bias + PUNY_TMAX ? PUNY_TMAX : k - bias;
      if (digit < t) break;
      w *= PUNY_BASE - t;
    }
    const length = output.length + 1;
    bias = adaptBias(i - oldi, length, oldi === 0);
    n += Math.floor(i / length);
    i %= length;
    output.splice(i, 0, n);
    i += 1;
  }
  return String.fromCodePoint(...output);
}

function decodeDigit(code: number): number {
  if (code >= 48 && code <= 57) return code - 22;
  if (code >= 65 && code <= 90) return code - 65;
  if (code >= 97 && code <= 122) return code - 97;
  return PUNY_BASE;
}

function adaptBias(delta: number, numPoints: number, first: boolean): number {
  let next = first ? Math.floor(delta / PUNY_DAMP) : delta >> 1;
  next += Math.floor(next / numPoints);
  let k = 0;
  while (next > ((PUNY_BASE - PUNY_TMIN) * PUNY_TMAX) >> 1) {
    next = Math.floor(next / (PUNY_BASE - PUNY_TMIN));
    k += PUNY_BASE;
  }
  return k + Math.floor(((PUNY_BASE - PUNY_TMIN + 1) * next) / (next + PUNY_SKEW));
}
