import type { Locale } from "@/i18n/locales";

/** Terminal marks that already end a heading. A colon is left as written. */
const TERMINAL = /[.!?。！？؟۔।…:：]["'”’»)\]]*$/u;

/** Sentence stop used on headings in this locale. */
export function headingStopMark(locale: Locale): string {
  if (locale === "ja" || locale === "zh") return "。";
  if (locale === "hi") return "।";
  return ".";
}

/**
 * Add a locale stop when a heading has no terminal punctuation.
 * Wording stays the same. Used where the same string is also a control label.
 */
export function headingStop(text: string, locale: Locale): string {
  const trimmed = text.trimEnd();
  if (!trimmed || TERMINAL.test(trimmed)) return text;
  return `${trimmed}${headingStopMark(locale)}${text.slice(trimmed.length)}`;
}
