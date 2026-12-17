import type { Locale } from "./locales";

const LATIN = new Set<Locale>(["en", "es", "pt", "fr"]);

/**
 * Stylesheets, plus the font files the first screen should start early.
 * Latin pages preload Nunito 600 (the intro sentence) and Fredoka.
 * Japanese preloads the kana face the intro sentence uses, then the heading.
 */
export function localeFontLinks(locale: Locale): {
  stylesheets: string[];
  /** Files the first screen paints. Listed in the order the browser should fetch them. */
  preload: string[];
} {
  if (LATIN.has(locale)) {
    return {
      stylesheets: ["/fonts/latin.css"],
      preload: [
        "/fonts/files/nunito-latin-600-normal.woff2",
        "/fonts/files/fredoka-latin-500-normal.woff2",
      ],
    };
  }
  if (locale === "hi") {
    return {
      stylesheets: ["/fonts/hi.css"],
      preload: ["/fonts/files/baloo-2-devanagari-500-normal.woff2"],
    };
  }
  if (locale === "ja") {
    return {
      stylesheets: ["/fonts/ja.css"],
      preload: [
        "/fonts/files/noto-sans-jp-119-400-normal.woff2",
        "/fonts/files/m-plus-rounded-1c-heading-500.woff2",
      ],
    };
  }
  if (locale === "zh") return { stylesheets: ["/fonts/zh.css"], preload: [] };
  if (locale === "ar") return { stylesheets: ["/fonts/ar.css"], preload: [] };
  return { stylesheets: [], preload: [] };
}
