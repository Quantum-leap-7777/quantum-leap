import type { Locale } from "./locales";

const LATIN = new Set<Locale>(["en", "es", "pt", "fr"]);

/**
 * Stylesheets, plus the one font file the intro sentence should start early.
 * Latin pages preload Nunito 600 only. Fredoka still loads for headings, but
 * it is not preloaded, so it does not compete with that sentence.
 * Japanese and Chinese body text uses the system UI face, so there is no
 * CJK body file to preload. Japanese still links the small rounded heading.
 */
export function localeFontLinks(locale: Locale): {
  stylesheets: string[];
  /** Files the first screen paints. Listed in the order the browser should fetch them. */
  preload: string[];
} {
  if (LATIN.has(locale)) {
    return {
      stylesheets: ["/fonts/latin.css"],
      preload: ["/fonts/files/nunito-latin-600-normal.woff2"],
    };
  }
  if (locale === "hi") {
    return {
      stylesheets: ["/fonts/hi.css"],
      preload: ["/fonts/files/baloo-2-devanagari-500-normal.woff2"],
    };
  }
  if (locale === "ja") {
    return { stylesheets: ["/fonts/ja.css"], preload: [] };
  }
  if (locale === "zh") return { stylesheets: [], preload: [] };
  if (locale === "ar") return { stylesheets: ["/fonts/ar.css"], preload: [] };
  return { stylesheets: [], preload: [] };
}
