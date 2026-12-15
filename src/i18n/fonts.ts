import type { Locale } from "./locales";

/**
 * Extra self-hosted font stylesheet for scripts Nunito does not cover.
 * Latin pages (English, Spanish, Portuguese, French) do not get one,
 * so they never download Chinese, Japanese, Arabic, or Devanagari CSS.
 */
export function fontStylesheet(locale: Locale): string | null {
  if (locale === "ar") return "/fonts/ar.css";
  if (locale === "hi") return "/fonts/hi.css";
  if (locale === "zh") return "/fonts/zh.css";
  if (locale === "ja") return "/fonts/ja.css";
  return null;
}
