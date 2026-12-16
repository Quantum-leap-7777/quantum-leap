import type { Locale } from "@/i18n/locales";

/**
 * On-device reading. Text extraction, chunking, and voice choice are pure
 * so they can be tested without a browser. The page speaks only with a
 * voice that matches the page language.
 */

export const SPEECH_RATE_KEY = "qss-speech-rate";

export const SPEEDS = {
  slower: 0.8,
  normal: 1,
  faster: 1.2,
} as const;

export type SpeechSpeed = keyof typeof SPEEDS;

/** Slightly slower than a typical voice, for people new to this topic. */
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

/** Stay under Chrome's roughly 15 second cutoff, including the slow rate. */
export function maxChunkChars(locale: Locale): number {
  if (locale === "ja" || locale === "zh" || locale === "hi" || locale === "ar") return 80;
  return 160;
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

export function pickVoice<T extends VoiceLike>(voices: readonly T[], locale: Locale): T | null {
  const matches = voices.filter((voice) => voiceMatchesLocale(voice.lang, locale));
  if (matches.length === 0) return null;
  const wanted = VOICE_LANG[locale].toLowerCase();
  const exact = matches.find(
    (voice) => voice.lang.trim().toLowerCase().replace(/_/g, "-") === wanted,
  );
  if (exact) return exact;
  return matches.find((voice) => voice.default) ?? matches[0];
}

const LONG_HEX = /0x[a-fA-F0-9]{16,}/g;
const SHORT_HEX = /0x[a-fA-F0-9]{2,}(?:…|\.{2,})[a-fA-F0-9]{2,}/g;

/** Replace raw hex addresses. A name such as vitalik.eth is left as written. */
export function speakableText(text: string, addressPhrase: string): string {
  return text
    .replace(SHORT_HEX, addressPhrase)
    .replace(LONG_HEX, addressPhrase)
    .replace(/\s*→\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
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
    const cjk = ch === "。" || ch === "！" || ch === "？" || ch === "؟";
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
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut < maxChars * 0.5) cut = rest.lastIndexOf("、", maxChars);
    if (cut < maxChars * 0.5) cut = rest.lastIndexOf("，", maxChars);
    if (cut < maxChars * 0.5) cut = rest.lastIndexOf(",", maxChars);
    if (cut < maxChars * 0.5) cut = maxChars;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export type CollectOptions = {
  addressPhrase: string;
  curiousLead: string;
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
  if (isSkipped(node)) return;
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
    const text = finishText(rawInline(node, nextCurious), options, nextCurious);
    if (text) segments.push({ text, node });
  } else if (!insideBlock && !hasBlockDescendant(node)) {
    const text = finishText(rawInline(node, nextCurious), options, nextCurious);
    if (text) segments.push({ text, node });
    return;
  }

  for (const child of elements(node)) {
    walk(child, segments, options, insideBlock || isBlock, nextCurious);
  }
}

function finishText(raw: string, options: CollectOptions, curiousOk: boolean): string {
  const stripped = withoutCuriousTail(raw, options.curiousLead, curiousOk);
  return speakableText(stripped, options.addressPhrase);
}

function rawInline(node: ReadNode, curiousOk: boolean): string {
  const parts: string[] = [];
  const children = node.childNodes;
  if (!children) return "";
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i];
    if (child.nodeType === TEXT) {
      parts.push(child.nodeValue ?? "");
      continue;
    }
    if (child.nodeType !== ELEMENT || isSkipped(child)) continue;
    if (attr(child, "data-read") === "curious") {
      if (curiousOk) parts.push(rawInline(child, true));
      continue;
    }
    const readAs = attr(child, "data-read-as");
    if (readAs !== null) {
      parts.push(readAs);
      continue;
    }
    const tag = child.nodeName.toUpperCase();
    if (BLOCKS.has(tag) || attr(child, "data-read") === "block" || tag === "DETAILS") continue;
    parts.push(rawInline(child, curiousOk));
  }
  return parts.join(" ");
}

function hasBlockDescendant(node: ReadNode): boolean {
  for (const child of elements(node)) {
    if (isSkipped(child)) continue;
    const tag = child.nodeName.toUpperCase();
    if (BLOCKS.has(tag) || attr(child, "data-read") === "block") return true;
    if (hasBlockDescendant(child)) return true;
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

function isSkipped(node: ReadNode): boolean {
  if (node.nodeType !== ELEMENT) return false;
  if (attr(node, "data-read") === "skip") return true;
  if (attr(node, "data-skip") !== null) return true;
  if (attr(node, "hidden") !== null) return true;
  if (attr(node, "aria-hidden") === "true") return true;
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

export function piecesFromSegments(
  segments: readonly { text: string }[],
  maxChars: number,
): SpeechPiece[] {
  return segments.flatMap((segment, index) =>
    chunkText(segment.text, maxChars).map((text) => ({ text, segment: index })),
  );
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
      hidden: true,
      playDisabled: true,
      playPressed: false,
      stopDisabled: true,
      showNoVoice: false,
      showExtras: false,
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
  voice: VoiceLike | null;
  onend: (() => void) | null;
  onerror: ((event?: { error?: string }) => void) | null;
};

export type SynthLike<U extends UtteranceLike = UtteranceLike> = {
  speak(utterance: U): void;
  cancel(): void;
  pause(): void;
  resume(): void;
};

export type ReadSession = {
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setRate: (rate: number) => void;
  phase: () => Playback;
};

/**
 * Speaks piece by piece. The first speak() happens in the same turn as
 * play(), which is what iOS Safari requires. Later pieces start from onend.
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

  function setPhase(next: Playback) {
    phase = next;
    options.onPhase(next);
  }

  function showSegment(index: number) {
    if (index === segment) return;
    segment = index;
    options.onSegment(index);
  }

  function speakAt(index: number, mine: number) {
    if (mine !== token) return;
    const piece = options.pieces[index];
    if (!piece) {
      showSegment(-1);
      setPhase("idle");
      return;
    }
    const utterance = options.createUtterance(piece.text);
    utterance.lang = options.lang;
    utterance.rate = rate;
    utterance.voice = options.voice;
    utterance.onend = () => {
      if (mine !== token || phase !== "playing") return;
      speakAt(index + 1, mine);
    };
    utterance.onerror = (event) => {
      if (mine !== token) return;
      const reason = event?.error;
      if (reason === "interrupted" || reason === "canceled" || reason === "cancelled") return;
      token += 1;
      showSegment(-1);
      setPhase("idle");
    };
    cursor = index;
    showSegment(piece.segment);
    options.synth.speak(utterance);
  }

  return {
    phase: () => phase,
    play() {
      if (options.pieces.length === 0 || phase === "playing") return;
      token += 1;
      cursor = 0;
      segment = -1;
      setPhase("playing");
      speakAt(0, token);
    },
    pause() {
      if (phase !== "playing") return;
      options.synth.pause();
      setPhase("paused");
    },
    resume() {
      if (phase !== "paused") return;
      options.synth.resume();
      setPhase("playing");
    },
    stop() {
      if (phase === "idle" && segment === -1) {
        options.synth.cancel();
        return;
      }
      token += 1;
      options.synth.cancel();
      showSegment(-1);
      setPhase("idle");
    },
    setRate(next: number) {
      rate = next;
      if (phase !== "playing") return;
      const restart = cursor;
      token += 1;
      options.synth.cancel();
      const mine = token;
      speakAt(restart, mine);
    },
  };
}
