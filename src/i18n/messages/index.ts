import type { Locale } from "../locales";
import { ar } from "./ar";
import { en, type Messages } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { hi } from "./hi";
import { ja } from "./ja";
import { pt } from "./pt";
import { zh } from "./zh";

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = {
  en,
  es,
  zh,
  hi,
  ar,
  pt,
  fr,
  ja,
};

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
