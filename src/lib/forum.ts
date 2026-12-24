import type { Locale } from "../i18n/locales";

/** Hosted Discourse forum. No trailing slash. */
export const DEFAULT_FORUM_URL = "https://quantum-safe-switch.discourse.group";

/** Discourse category path for each site language. */
export const FORUM_CATEGORY_PATH: Record<Locale, string> = {
  en: "/c/english/3",
  es: "/c/espanol/4",
  zh: "/c/chinese/5",
  hi: "/c/hindi/6",
  ar: "/c/arabic/7",
  pt: "/c/portugues/8",
  fr: "/c/francais/9",
  ja: "/c/japanese/10",
};

/** Forum origin used by the Questions page. Override with NEXT_PUBLIC_FORUM_URL. */
export function forumBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_FORUM_URL || DEFAULT_FORUM_URL;
  return raw.replace(/\/+$/, "");
}

/** Language category a visitor should land in. */
export function forumCategoryUrl(locale: Locale): string {
  return `${forumBaseUrl()}${FORUM_CATEGORY_PATH[locale]}`;
}

/** Public Discourse profile for a helper handle such as qss_admin. */
export function forumProfileUrl(username: string): string {
  return `${forumBaseUrl()}/u/${username}`;
}
