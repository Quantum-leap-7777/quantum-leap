/**
 * MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.
 * English in src/i18n/messages/en.ts is the source of truth.
 */
import dict from "./zh.json";
import { en } from "./en";
import { localize } from "../shape";

export const zh = localize(en, dict);
