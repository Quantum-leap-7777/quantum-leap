import type { Locale } from "@/i18n/locales";
import { prepareSpoken } from "./spokenText";

/**
 * On-device reading. Text extraction, chunking, and voice choice are pure
 * so they can be tested without a browser. The page speaks only with a
 * voice that matches the page language.
 */

export const SPEECH_RATE_KEY = "qss-speech-rate";
/** The visitor's chosen voiceURI, or lang::name when the device has no URI. */
export const SPEECH_VOICE_KEY = "qss-voice";

/** Picker value for the recorded clip. Not a device voice id. */
export const SITE_VOICE_ID = "__site__";

/**
 * Rates near 1 stay smooth on iOS. A bigger stretch (the old 0.8 / 1.2)
 * makes Safari time-stretch the voice, which sounds warbly.
 * Slower is only a little under 1, and it is still the default.
 */
export const SPEEDS = {
  slower: 0.95,
  normal: 1,
  faster: 1.1,
} as const;

export type SpeechSpeed = keyof typeof SPEEDS;

export const DEFAULT_SPEED: SpeechSpeed = "slower";

export type Playback = "idle" | "playing" | "paused";

export type VoiceSupport = "pending" | "ready" | "none" | "missing";

/**
 * BCP 47 tag we ask the device for.
 * Simplified Chinese (zh-Hans) maps to zh-CN. Portuguese is Brazilian.
 */
export const VOICE_LANG: Record<Locale, string> = {
  en: "en",
  es: "es",
  zh: "zh-CN",
  hi: "hi",
  ar: "ar",
  pt: "pt-BR",
  fr: "fr",
  ja: "ja",
};

export type VoiceLike = {
  lang: string;
  name?: string;
  default?: boolean;
  localService?: boolean;
  voiceURI?: string;
};

export type ReadNode = {
  nodeType: number;
  nodeName: string;
  nodeValue?: string | null;
  childNodes?: ArrayLike<ReadNode>;
  getAttribute?(name: string): string | null;
};

export type ReadableSegment = {
  text: string;
  node: ReadNode;
};

const ELEMENT = 1;
const TEXT = 3;

const BLOCKS = new Set([
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "P",
  "LI",
  "SUMMARY",
  "FIGCAPTION",
  "BLOCKQUOTE",
  "DT",
  "DD",
  "CAPTION",
  "TH",
  "TD",
]);

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "SVG",
  "NOSCRIPT",
  "BUTTON",
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
  "CODE",
  "PRE",
  "NAV",
  "FOOTER",
  "HEADER",
  "IFRAME",
]);

/**
 * Steady chunks, grouped on sentence boundaries.
 * Latin aims for 180–300 characters: long enough to finish a sentence,
 * including one with commas, so iOS does not reset the pitch at a comma.
 * Japanese and Chinese stay shorter because each character is spoken.
 */
export function chunkWindow(locale: Locale): { min: number; max: number } {
  if (locale === "ja" || locale === "zh") return { min: 60, max: 120 };
  if (locale === "hi" || locale === "ar") return { min: 120, max: 200 };
  return { min: 180, max: 300 };
}

export function maxChunkChars(locale: Locale): number {
  return chunkWindow(locale).max;
}

export function parseSpeechSpeed(value: string | null | undefined): SpeechSpeed {
  if (value === "slower" || value === "normal" || value === "faster") return value;
  return DEFAULT_SPEED;
}

export function voiceMatchesLocale(voiceLang: string, locale: Locale): boolean {
  const voice = voiceLang.trim().toLowerCase().replace(/_/g, "-");
  if (!voice) return false;
  if (locale === "zh") {
    if (/(^|-)(tw|hk|mo|hant)(-|$)/.test(voice)) return false;
    return (
      voice === "zh" ||
      voice.startsWith("zh-cn") ||
      voice.startsWith("zh-hans") ||
      voice === "cmn" ||
      voice.startsWith("cmn-cn") ||
      voice.startsWith("cmn-hans")
    );
  }
  if (locale === "pt") {
    if (voice.startsWith("pt-pt")) return false;
    return voice === "pt" || voice.startsWith("pt-br");
  }
  const base = VOICE_LANG[locale].toLowerCase().split("-")[0];
  return voice === base || voice.startsWith(`${base}-`);
}

/** Apple novelty voices. They sound choppy or silly, and iOS will pick one if we do not refuse it. */
const NOVELTY_NAME =
  /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox)$/i;

/** Eloquence voices are the other robotic set. Never use them. */
const ELOQUENCE_NAME = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)$/i;

const NATURAL_NAME =
  /^(aaron|alex|allison|amelie|amélie|audrey|aurélie|aurelie|ava|daniel|evan|felipe|fernanda|fiona|francisca|jacques|joana|jorge|karen|kate|kyoko|lekha|luciana|maged|moira|monica|nathan|nicky|otoya|paulina|samantha|serena|sinji|sin-ji|susan|tarik|thomas|tian-tian|tingting|tom|veena|vicki|victoria|zoe)$/i;

function bareVoiceName(name: string): string {
  return (name.split("(")[0] ?? name).replace(/\s+/g, " ").trim();
}

function voiceBlob(voice: VoiceLike): string {
  return `${voice.name ?? ""} ${voice.voiceURI ?? ""}`.toLowerCase();
}

export type VoiceTier = "premium" | "siri" | "enhanced" | "natural" | "compact" | "excluded";

/** Novelty and Eloquence are never spoken. Compact is allowed only as a last resort. */
export function isExcludedVoice(voice: VoiceLike): boolean {
  const blob = voiceBlob(voice);
  if (blob.includes("eloquence") || blob.includes("novelty")) return true;
  const bare = bareVoiceName(voice.name ?? "");
  if (!bare) return false;
  return NOVELTY_NAME.test(bare) || ELOQUENCE_NAME.test(bare);
}

/**
 * Premium, then Enhanced, then a Siri voice if the device ever exposes one.
 * The name and the voiceURI both count. iOS often puts the quality only in the URI.
 */
export function voiceTier(voice: VoiceLike): VoiceTier {
  if (isExcludedVoice(voice)) return "excluded";
  const blob = voiceBlob(voice);
  if (blob.includes("premium") || blob.includes("com.apple.voice.premium")) return "premium";
  if (blob.includes("com.apple.ttsbundle.siri") || /\bsiri\b/.test(blob)) return "siri";
  if (blob.includes("enhanced") || blob.includes("com.apple.voice.enhanced")) return "enhanced";
  if (/\bcompact\b/.test(blob)) return "compact";
  return "natural";
}

/** Compact and novelty voices are what make iOS sound unsteady. */
export function isDispreferredVoice(voice: VoiceLike): boolean {
  const tier = voiceTier(voice);
  return tier === "compact" || tier === "excluded";
}

const TIER_SCORE: Record<VoiceTier, number> = {
  premium: 500,
  siri: 420,
  enhanced: 360,
  natural: 140,
  compact: 40,
  excluded: -1000,
};

/** Higher is smoother. Used only to order voices that already match the page language. */
export function voiceScore(voice: VoiceLike, locale: Locale): number {
  const tier = voiceTier(voice);
  if (tier === "excluded") return TIER_SCORE.excluded;
  let score = TIER_SCORE[tier];
  if (voice.localService) score += 40;
  if (NATURAL_NAME.test(bareVoiceName(voice.name ?? ""))) score += 30;
  if (voice.default && tier !== "compact") score += 15;
  const lang = voice.lang.trim().toLowerCase().replace(/_/g, "-");
  if (lang === VOICE_LANG[locale].toLowerCase()) score += 20;
  return score;
}

function byVoiceScore<T extends VoiceLike>(locale: Locale) {
  return (a: T, b: T) => {
    const score = voiceScore(b, locale) - voiceScore(a, locale);
    if (score !== 0) return score;
    return (a.name ?? "").localeCompare(b.name ?? "", "en");
  };
}

/** Voices for this page language, best first. Novelty and Eloquence are left out. */
export function voicesForLocale<T extends VoiceLike>(voices: readonly T[], locale: Locale): T[] {
  return voices
    .filter((voice) => voiceMatchesLocale(voice.lang, locale) && !isExcludedVoice(voice))
    .sort(byVoiceScore(locale));
}

/**
 * Best voice for this locale.
 * An empty list means the browser has not loaded voices yet (iOS often
 * returns [] until voiceschanged). That is different from "no matching voice".
 * A list of only novelty or Eloquence voices returns null. Compact is used
 * when it is the only voice left.
 */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], locale: Locale): T | null {
  return voicesForLocale(voices, locale)[0] ?? null;
}

/** Stable id for localStorage. voiceURI when the device has one. */
export function voiceStorageId(voice: VoiceLike): string {
  const uri = voice.voiceURI?.trim();
  if (uri) return uri;
  return `${voice.lang}::${voice.name?.trim() ?? ""}`;
}

/**
 * Play the recorded clip unless the visitor saved a device voice that is still installed.
 * No saved choice, the site voice, or a missing saved voice all use the clip.
 * An empty device list does not cancel a saved device voice: voices may still be loading.
 */
export function usesSiteVoice(
  storedId: string | null | undefined,
  availableIds: readonly string[],
): boolean {
  if (!storedId || storedId === SITE_VOICE_ID) return true;
  if (availableIds.length === 0) return false;
  return !availableIds.includes(storedId);
}

export type ReadingMode = "idle" | "clip" | "speech";

export type VoiceSwitchPlan =
  | "save"
  | "start-speech"
  | "restart-speech"
  | "start-clip"
  | "idle"
  | "set-speech-voice";

/** What a voice-picker change should do to the reading that is already underway. */
export function voiceSwitchPlan(input: {
  nextSite: boolean;
  phase: Playback;
  mode: ReadingMode;
}): VoiceSwitchPlan {
  if (input.phase === "idle" || input.mode === "idle") return "save";
  if (input.nextSite) {
    if (input.mode === "speech" && input.phase === "playing") return "start-clip";
    if (input.mode === "speech" && input.phase === "paused") return "idle";
    return "save";
  }
  if (input.mode === "clip" && input.phase === "playing") return "start-speech";
  if (input.mode === "clip" && input.phase === "paused") return "idle";
  if (input.mode === "speech" && input.phase === "playing") return "restart-speech";
  if (input.mode === "speech" && input.phase === "paused") return "set-speech-voice";
  return "save";
}

/**
 * The saved voice if it is still installed for this language.
 * Otherwise the best voice. A saved novelty voice is ignored.
 */
export function chooseVoice<T extends VoiceLike>(
  voices: readonly T[],
  locale: Locale,
  storedId: string | null | undefined,
): T | null {
  const ranked = voicesForLocale(voices, locale);
  if (storedId) {
    const saved = ranked.find((voice) => voiceStorageId(voice) === storedId);
    if (saved) return saved;
  }
  return ranked[0] ?? null;
}

/**
 * True when this language has a voice, and none of them is Premium, Enhanced, or Siri.
 * That is the compact or default voice, which is when the download tip is useful.
 */
export function shouldOfferVoiceDownload(voices: readonly VoiceLike[], locale: Locale): boolean {
  const ranked = voicesForLocale(voices, locale);
  if (ranked.length === 0) return false;
  return !ranked.some((voice) => {
    const tier = voiceTier(voice);
    return tier === "premium" || tier === "enhanced" || tier === "siri";
  });
}

/**
 * iPhone, iPad, and iPod, including iPadOS that reports a desktop Mac.
 * A desktop Mac is left out: its voice settings are in a different place.
 * Nothing here is stored. It only reads the user agent the page already has.
 */
export function isIosDevice(input: {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
}): boolean {
  const ua = input.userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Mac/i.test(input.platform ?? "") && (input.maxTouchPoints ?? 0) > 1;
}

/**
 * Keep the same voice for the whole reading.
 * If iOS replaces the voice list, follow voiceURI (then name + language),
 * never a different voice that merely shares the language.
 */
export function matchLockedVoice<T extends VoiceLike>(locked: T, voices: readonly T[]): T {
  if (voices.some((voice) => voice === locked)) return locked;
  const uri = locked.voiceURI?.trim();
  if (uri) {
    const byUri = voices.find((voice) => voice.voiceURI === uri);
    if (byUri) return byUri;
  }
  const name = locked.name?.trim().toLowerCase();
  const lang = locked.lang.trim().toLowerCase();
  if (name) {
    const byName = voices.find(
      (voice) =>
        (voice.name?.trim().toLowerCase() ?? "") === name &&
        voice.lang.trim().toLowerCase() === lang,
    );
    if (byName) return byName;
  }
  return locked;
}

/** Once reading has started, a later voiceschanged must not swap the voice. */
export function shouldKeepLockedVoice(phase: Playback): boolean {
  return phase !== "idle";
}

const LONG_HEX = /0x[a-fA-F0-9]{16,}/g;
const SHORT_HEX = /0x[a-fA-F0-9]{2,}(?:…|\.{2,})[a-fA-F0-9]{2,}/g;
const URL_TEXT = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi;
const EMOJI =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;
const DECORATIVE = /[•·∙●○■□▪▫★☆✦✧✔✓✕✖※†‡|~]+/g;
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\uFEFF]/g;

/** Replace raw hex addresses. A name such as vitalik.eth is left as written. */
export function speakableText(text: string, addressPhrase: string): string {
  return text
    .replace(INVISIBLE, "")
    .replace(URL_TEXT, " ")
    .replace(SHORT_HEX, addressPhrase)
    .replace(LONG_HEX, addressPhrase)
    .replace(EMOJI, " ")
    .replace(/\s*[→←]\s*/g, ", ")
    .replace(/\s*[—–…]+\s*/g, ", ")
    .replace(/\*/g, " ")
    .replace(DECORATIVE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SENTENCE_END = /[.!?。！？؟۔।…]["'”’»)\]]*$/u;

/** A heading or list item with no stop is run into the next sentence on iOS. */
export function withSentencePause(text: string, locale: Locale): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (SENTENCE_END.test(clean)) return clean;
  const end = locale === "ja" || locale === "zh" ? "。" : ".";
  if (/[:：]$/.test(clean)) return `${clean.slice(0, -1)}${end}`;
  return `${clean}${end}`;
}

export function withoutCuriousTail(text: string, lead: string, include: boolean): string {
  if (include || lead.trim() === "") return text;
  const index = text.indexOf(lead);
  if (index === -1) return text;
  return text.slice(0, index).trim();
}

export function chunkText(text: string, maxChars: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const chunks: string[] = [];
  let buffer = "";
  for (const sentence of splitSentences(clean)) {
    if (sentence.length > maxChars) {
      if (buffer) chunks.push(buffer);
      buffer = "";
      chunks.push(...splitLong(sentence, maxChars));
      continue;
    }
    const next = buffer ? `${buffer} ${sentence}` : sentence;
    if (next.length <= maxChars) buffer = next;
    else {
      if (buffer) chunks.push(buffer);
      buffer = sentence;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function splitSentences(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const cjk =
      ch === "。" ||
      ch === "！" ||
      ch === "？" ||
      ch === "؟" ||
      ch === "۔" ||
      ch === "।";
    const bang = ch === "!" || ch === "?";
    const period = ch === "." && !isDecimal(text, i) && !isAbbreviation(text, i);
    if (!cjk && !bang && !period) continue;
    if (period) {
      const next = text[i + 1] ?? "";
      if (/[0-9A-Za-z]/.test(next)) continue;
    }
    parts.push(text.slice(start, i + 1).trim());
    start = i + 1;
  }
  const rest = text.slice(start).trim();
  if (rest) parts.push(rest);
  return parts.filter(Boolean);
}

function isDecimal(text: string, index: number): boolean {
  return /[0-9]/.test(text[index - 1] ?? "") && /[0-9]/.test(text[index + 1] ?? "");
}

function isAbbreviation(text: string, index: number): boolean {
  let start = index - 1;
  while (start >= 0 && /[A-Za-z]/.test(text[start] ?? "")) start -= 1;
  const word = text.slice(start + 1, index);
  return word.length > 0 && word.length <= 2;
}

function splitLong(text: string, maxChars: number): string[] {
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length > maxChars) {
    const window = rest.slice(0, maxChars);
    const marks = [";", ":", "—", "–", " ", "、"];
    let cut = -1;
    for (const mark of marks) {
      const at = window.lastIndexOf(mark);
      if (at >= maxChars * 0.5) {
        cut = mark === " " || mark === "、" ? at : at + 1;
        break;
      }
    }
    if (cut < maxChars * 0.5) cut = maxChars;
    let piece = rest.slice(0, cut).trim().replace(/[,，、]+$/u, "").trim();
    if (!piece) piece = rest.slice(0, cut).trim();
    parts.push(piece);
    rest = rest.slice(cut).replace(/^[,，、\s]+/u, "").trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export type CollectOptions = {
  addressPhrase: string;
  curiousLead: string;
  locale?: Locale;
  /** Skip a node the page has hidden with CSS, such as a field-guide role that is not selected. */
  skipNode?: (node: ReadNode) => boolean;
};

export function collectPageReading(
  banner: ReadNode | null,
  main: ReadNode | null,
  options: CollectOptions,
): ReadableSegment[] {
  const segments: ReadableSegment[] = [];
  if (banner) collectInto(banner, segments, options);
  if (main) collectInto(main, segments, options);
  return segments;
}

/** A sentence ready for the voice. The page text is not changed. */
export function spokenSentence(text: string, locale: Locale): string {
  return withSentencePause(prepareSpoken(text, locale), locale);
}

/**
 * The banner is spoken at the start of a listening session.
 * The last slide, step, or standalone page closes with the reminder.
 * A page in between gets neither.
 */
export function bannerPlan(
  freshSession: boolean,
  isLast: boolean,
): { opening: boolean; closing: boolean } {
  return { opening: freshSession, closing: isLast };
}

/**
 * Intro slides while the welcome is open. Walk-through steps otherwise, when one step is hidden.
 * A normal page is one reading, so it is both the start and the end of its own sequence.
 */
export function sequencePlace(input: {
  introOpen: boolean;
  slides: readonly { hidden: boolean }[];
  steps: readonly { hidden: boolean }[];
}): { index: number; count: number; isLast: boolean } {
  const stepped = (panes: readonly { hidden: boolean }[]) => {
    if (panes.length < 2 || !panes.some((pane) => pane.hidden)) return null;
    const index = panes.findIndex((pane) => !pane.hidden);
    if (index < 0) return null;
    return { index, count: panes.length, isLast: index === panes.length - 1 };
  };
  const place = input.introOpen ? stepped(input.slides) : stepped(input.steps);
  return place ?? { index: 0, count: 1, isLast: true };
}

/** Put the banner sentence first, and the closing reminder last, only when this view needs them. */
export function withBannerSpeech<T extends { text: string }>(
  page: readonly T[],
  plan: { opening: boolean; closing: boolean },
  opening: T | null,
  closing: T | null,
): T[] {
  const segments: T[] = [];
  if (plan.opening && opening && opening.text.trim()) segments.push(opening);
  segments.push(...page);
  if (plan.closing && closing && closing.text.trim()) segments.push(closing);
  return segments;
}

function collectInto(root: ReadNode, segments: ReadableSegment[], options: CollectOptions) {
  walk(root, segments, options, false, false);
}

function walk(
  node: ReadNode,
  segments: ReadableSegment[],
  options: CollectOptions,
  insideBlock: boolean,
  curiousOk: boolean,
) {
  if (node.nodeType !== ELEMENT) return;
  if (isSkipped(node, options)) return;
  if (attr(node, "data-read") === "curious" && !curiousOk) return;

  const readAs = attr(node, "data-read-as");
  if (readAs !== null) {
    const text = finishText(readAs, options, curiousOk);
    if (text) segments.push({ text, node });
    return;
  }

  const tag = node.nodeName.toUpperCase();
  if (tag === "DETAILS" && !isOpen(node)) {
    for (const child of elements(node)) {
      if (child.nodeName.toUpperCase() === "SUMMARY") {
        walk(child, segments, options, insideBlock, curiousOk);
      }
    }
    return;
  }

  const openDetails = tag === "DETAILS" && isOpen(node);
  const nextCurious = curiousOk || openDetails;
  const isBlock = BLOCKS.has(tag) || attr(node, "data-read") === "block";

  if (isBlock) {
    const text = finishText(rawInline(node, nextCurious, options), options, nextCurious);
    if (text) segments.push({ text, node });
  } else if (!insideBlock && !hasBlockDescendant(node, options)) {
    const text = finishText(rawInline(node, nextCurious, options), options, nextCurious);
    if (text) segments.push({ text, node });
    return;
  }

  for (const child of elements(node)) {
    walk(child, segments, options, insideBlock || isBlock, nextCurious);
  }
}

function finishText(raw: string, options: CollectOptions, curiousOk: boolean): string {
  const stripped = withoutCuriousTail(raw, options.curiousLead, curiousOk);
  const locale = options.locale ?? "en";
  const spoken = prepareSpoken(speakableText(stripped, options.addressPhrase), locale);
  return withSentencePause(spoken, locale);
}

function rawInline(node: ReadNode, curiousOk: boolean, options: CollectOptions): string {
  const parts: string[] = [];
  const children = node.childNodes;
  if (!children) return "";
  let joinText = false;
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i];
    if (child.nodeType === TEXT) {
      const value = child.nodeValue ?? "";
      if (joinText && parts.length > 0) parts[parts.length - 1] += value;
      else parts.push(value);
      joinText = true;
      continue;
    }
    if (child.nodeType === ELEMENT && child.nodeName.toUpperCase() === "WBR") {
      joinText = true;
      continue;
    }
    const keepClass = (attr(child, "class") ?? "").split(/\s+/);
    if (
      child.nodeType === ELEMENT &&
      (keepClass.includes("ja-keep") ||
        keepClass.includes("keep-label") ||
        keepClass.includes("keep-token") ||
        keepClass.includes("banner-keep"))
    ) {
      const kept = rawInline(child, curiousOk, options);
      if (parts.length > 0) parts[parts.length - 1] += kept;
      else parts.push(kept);
      joinText = true;
      continue;
    }
    joinText = false;
    if (child.nodeType !== ELEMENT || isSkipped(child, options)) continue;
    if (attr(child, "data-read") === "curious") {
      if (curiousOk) parts.push(rawInline(child, true, options));
      continue;
    }
    const readAs = attr(child, "data-read-as");
    if (readAs !== null) {
      parts.push(readAs);
      continue;
    }
    const tag = child.nodeName.toUpperCase();
    if (BLOCKS.has(tag) || attr(child, "data-read") === "block" || tag === "DETAILS") continue;
    parts.push(rawInline(child, curiousOk, options));
  }
  return parts.join(" ");
}

function hasBlockDescendant(node: ReadNode, options: CollectOptions): boolean {
  for (const child of elements(node)) {
    if (isSkipped(child, options)) continue;
    const tag = child.nodeName.toUpperCase();
    if (BLOCKS.has(tag) || attr(child, "data-read") === "block") return true;
    if (hasBlockDescendant(child, options)) return true;
  }
  return false;
}

function elements(node: ReadNode): ReadNode[] {
  const children = node.childNodes;
  if (!children) return [];
  const list: ReadNode[] = [];
  for (let i = 0; i < children.length; i += 1) {
    if (children[i].nodeType === ELEMENT) list.push(children[i]);
  }
  return list;
}

function isSkipped(node: ReadNode, options?: CollectOptions): boolean {
  if (node.nodeType !== ELEMENT) return false;
  if (attr(node, "data-read") === "skip") return true;
  if (attr(node, "data-skip") !== null) return true;
  if (attr(node, "hidden") !== null) return true;
  if (attr(node, "aria-hidden") === "true") return true;
  if (options?.skipNode?.(node)) return true;
  return SKIP_TAGS.has(node.nodeName.toUpperCase());
}

function isOpen(node: ReadNode): boolean {
  const value = attr(node, "open");
  return value !== null && value !== "false";
}

function attr(node: ReadNode, name: string): string | null {
  return node.getAttribute?.(name) ?? null;
}

export type SpeechPiece = {
  text: string;
  segment: number;
};

/**
 * Join short blocks into one steady utterance.
 * A new section starts a chunk only after the current one is already long
 * enough. Sentence boundaries are kept. cancel() is not involved here.
 */
export function piecesFromSegments(
  segments: readonly { text: string }[],
  maxChars: number,
  minChars = 0,
): SpeechPiece[] {
  const sentences: { text: string; segment: number }[] = [];
  segments.forEach((segment, index) => {
    const clean = segment.text.replace(/\s+/g, " ").trim();
    if (!clean) return;
    for (const sentence of splitSentences(clean)) {
      sentences.push({ text: sentence, segment: index });
    }
  });

  const pieces: SpeechPiece[] = [];
  let buffer = "";
  let segment = 0;

  function flush() {
    if (!buffer) return;
    pieces.push({ text: buffer, segment });
    buffer = "";
  }

  for (const sentence of sentences) {
    if (sentence.text.length > maxChars) {
      flush();
      for (const part of splitLong(sentence.text, maxChars)) {
        pieces.push({ text: part, segment: sentence.segment });
      }
      continue;
    }
    if (buffer && sentence.segment !== segment && buffer.length >= minChars) {
      flush();
    }
    if (!buffer) segment = sentence.segment;
    const next = buffer ? `${buffer} ${sentence.text}` : sentence.text;
    if (buffer && next.length > maxChars) {
      flush();
      buffer = sentence.text;
      segment = sentence.segment;
      continue;
    }
    buffer = next;
  }
  flush();
  return pieces;
}

const SPEED_ORDER: SpeechSpeed[] = ["slower", "normal", "faster"];

/** One control cycles the saved speed. Slower stays the start. */
export function nextSpeechSpeed(current: SpeechSpeed): SpeechSpeed {
  const index = SPEED_ORDER.indexOf(current);
  return SPEED_ORDER[(index + 1) % SPEED_ORDER.length] ?? "slower";
}

export function readerControlState(input: {
  phase: Playback;
  voice: VoiceSupport;
  /** The visitor tapped Read. Until then, a missing voice stays off the page. */
  asked?: boolean;
}): {
  hidden: boolean;
  playDisabled: boolean;
  playPressed: boolean;
  stopDisabled: boolean;
  showNoVoice: boolean;
  showExtras: boolean;
} {
  if (input.voice === "missing") {
    return {
      // A recorded clip can still play when the device has no speech engine.
      hidden: false,
      playDisabled: false,
      playPressed: input.phase === "playing",
      stopDisabled: input.phase === "idle",
      showNoVoice: Boolean(input.asked),
      showExtras: input.phase !== "idle",
    };
  }
  return {
    hidden: false,
    // Stay tappable while voices load, so the first paint never changes shape.
    playDisabled: false,
    playPressed: input.phase === "playing",
    stopDisabled: input.phase === "idle",
    showNoVoice: Boolean(input.asked) && input.voice === "none",
    showExtras: input.phase !== "idle",
  };
}

export function playLabelKey(phase: Playback): "play" | "pause" | "resume" {
  if (phase === "playing") return "pause";
  if (phase === "paused") return "resume";
  return "play";
}

export function scrollBehavior(reduceMotion: boolean): "auto" | "smooth" {
  return reduceMotion ? "auto" : "smooth";
}

export type UtteranceLike = {
  text: string;
  lang: string;
  rate: number;
  pitch?: number;
  voice: VoiceLike | null;
  onend: (() => void) | null;
  onerror: ((event?: { error?: string }) => void) | null;
};

export type SynthLike<U extends UtteranceLike = UtteranceLike> = {
  speak(utterance: U): void;
  cancel(): void;
  /**
   * Not used to continue a paused reading. iOS often ignores resume() after
   * pause(). This only clears the paused flag that cancel() can leave behind.
   */
  resume(): void;
};

export type QueueReason = "start" | "continue" | "pause" | "resume" | "stop" | "rate" | "voice";

/**
 * cancel() only when the visitor starts, stops, pauses, or changes speed.
 * The next chunk is speak() alone. After cancel(), resume() then speak()
 * in the same turn, because iOS drops a speak() that follows cancel()
 * directly, and a timer would lose the tap that iOS requires.
 */
export function queueStep(reason: QueueReason): {
  cancel: boolean;
  unstick: boolean;
  speak: boolean;
} {
  if (reason === "continue") return { cancel: false, unstick: false, speak: true };
  if (reason === "pause" || reason === "stop") {
    return { cancel: true, unstick: false, speak: false };
  }
  return { cancel: true, unstick: true, speak: true };
}

export type FollowAction = "keep" | "stop" | "restart";

/**
 * The visible slide, step, or page changed.
 * Playing: cancel the old speech and read what is on screen now.
 * Paused or stopped: cancel anything still queued, and stay quiet.
 */
export function readingFollowAction(phase: Playback, contentChanged: boolean): FollowAction {
  if (!contentChanged) return "keep";
  if (phase === "playing") return "restart";
  if (phase === "paused") return "stop";
  return "keep";
}

/** Which panes are on screen. A slide change flips hidden flags and changes this key. */
export function paneVisibilityKey(panes: readonly { id: string; hidden: boolean }[]): string {
  return panes.map((pane) => `${pane.id}:${pane.hidden ? "hidden" : "shown"}`).join("|");
}

/** Path plus the panes on screen, so a route change and a slide change are both visible. */
export function readingViewKey(
  pathname: string,
  panes: readonly { id: string; hidden: boolean }[],
): string {
  return `${pathname}::${paneVisibilityKey(panes)}`;
}

/** Cancel the previous view, and start the new one only when reading was already playing. */
export function applyReadingFollow(
  phase: Playback,
  contentChanged: boolean,
  actions: { cancel: () => void; start: () => void },
): FollowAction {
  const action = readingFollowAction(phase, contentChanged);
  if (action === "restart") {
    actions.cancel();
    actions.start();
  } else if (action === "stop") {
    actions.cancel();
  }
  return action;
}

/** iOS reports not-allowed when a speak() is outside the tap. canceled means we stopped on purpose. */
export function speechErrorStopsPlayback(error: string | undefined): boolean {
  return error !== "interrupted" && error !== "canceled" && error !== "cancelled";
}

export type ReadSession = {
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setRate: (rate: number) => void;
  setVoice: (voice: VoiceLike) => void;
  phase: () => Playback;
};

/**
 * Speaks piece by piece. The first speak() happens in the same turn as
 * play(), which is what iOS Safari requires. Later pieces start from onend,
 * with no cancel() between them. Pause restarts the current chunk on resume,
 * because iOS pause()/resume() drops the rest of the utterance.
 */
export function createReadSession<U extends UtteranceLike>(options: {
  synth: SynthLike<U>;
  createUtterance: (text: string) => U;
  pieces: readonly SpeechPiece[];
  voice: VoiceLike;
  lang: string;
  rate: number;
  onSegment: (index: number) => void;
  onPhase: (phase: Playback) => void;
}): ReadSession {
  let phase: Playback = "idle";
  let cursor = 0;
  let rate = options.rate;
  let token = 0;
  let segment = -1;
  let voice = options.voice;

  function setPhase(next: Playback) {
    phase = next;
    options.onPhase(next);
  }

  function showSegment(index: number) {
    if (index === segment) return;
    segment = index;
    options.onSegment(index);
  }

  function applyQueue(reason: QueueReason) {
    const step = queueStep(reason);
    if (step.cancel) options.synth.cancel();
    if (step.unstick) options.synth.resume();
  }

  function speakAt(index: number, mine: number, unstickAfter = false) {
    if (mine !== token) return;
    const piece = options.pieces[index];
    if (!piece) {
      showSegment(-1);
      setPhase("idle");
      return;
    }
    const utterance = options.createUtterance(piece.text);
    utterance.lang = voice.lang || options.lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.voice = voice;
    utterance.onend = () => {
      if (mine !== token || phase !== "playing") return;
      speakAt(index + 1, mine);
    };
    utterance.onerror = (event) => {
      if (mine !== token) return;
      if (!speechErrorStopsPlayback(event?.error)) return;
      token += 1;
      showSegment(-1);
      setPhase("idle");
    };
    cursor = index;
    showSegment(piece.segment);
    options.synth.speak(utterance);
    // If cancel() left the engine paused, the utterance is queued until resume().
    if (unstickAfter) options.synth.resume();
  }

  return {
    phase: () => phase,
    play() {
      if (options.pieces.length === 0 || phase === "playing" || phase === "paused") return;
      token += 1;
      cursor = 0;
      segment = -1;
      applyQueue("start");
      setPhase("playing");
      speakAt(0, token, true);
    },
    pause() {
      if (phase !== "playing") return;
      token += 1;
      applyQueue("pause");
      setPhase("paused");
    },
    resume() {
      if (phase !== "paused") return;
      token += 1;
      applyQueue("resume");
      setPhase("playing");
      speakAt(cursor, token, true);
    },
    stop() {
      if (phase === "idle" && segment === -1) {
        applyQueue("stop");
        return;
      }
      token += 1;
      applyQueue("stop");
      showSegment(-1);
      setPhase("idle");
    },
    setRate(next: number) {
      rate = next;
      if (phase !== "playing") return;
      const restart = cursor;
      token += 1;
      applyQueue("rate");
      speakAt(restart, token, true);
    },
    setVoice(next: VoiceLike) {
      voice = next;
      if (phase !== "playing") return;
      const restart = cursor;
      token += 1;
      applyQueue("voice");
      speakAt(restart, token, true);
    },
  };
}
