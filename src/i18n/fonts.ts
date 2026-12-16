import type { Locale } from "./locales";

const LATIN = new Set<Locale>(["en", "es", "pt", "fr"]);

/**
 * Stylesheets and the one heading file to preload.
 * Latin pages get Fredoka only. Hindi and Japanese append their rounded
 * heading face to the body-font sheet. Chinese and Arabic stay on Noto.
 */
export function localeFontLinks(locale: Locale): {
  stylesheets: string[];
  preload: string | null;
} {
  if (LATIN.has(locale)) {
    return {
      stylesheets: ["/fonts/latin.css"],
      preload: "/fonts/files/fredoka-latin-500-normal.woff2",
    };
  }
  if (locale === "hi") {
    return {
      stylesheets: ["/fonts/hi.css"],
      preload: "/fonts/files/baloo-2-devanagari-500-normal.woff2",
    };
  }
  if (locale === "ja") {
    return {
      stylesheets: ["/fonts/ja.css"],
      preload: "/fonts/files/m-plus-rounded-1c-heading-500.woff2",
    };
  }
  if (locale === "zh") return { stylesheets: ["/fonts/zh.css"], preload: null };
  if (locale === "ar") return { stylesheets: ["/fonts/ar.css"], preload: null };
  return { stylesheets: [], preload: null };
}
