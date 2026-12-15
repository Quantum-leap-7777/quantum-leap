/**
 * MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.
 * English in src/i18n/messages/en.ts is the source of truth.
 */
import dict from "./fr.json";
import { en } from "./en";
import { localize } from "../shape";

export const fr = localize(en, dict);
