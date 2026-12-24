import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { PATHS } from "./paths";

const ROOT = path.resolve(__dirname, "../..");

function readPublic(name: string): string {
  return readFileSync(path.join(ROOT, "public", name), "utf8");
}

/** Old promises that called waiting, a place, a person, or funds safe. */
const RETIRED: Record<(typeof LOCALES)[number], string[]> = {
  en: [
    "Waiting is safe",
    "kind and safe",
    "keep me safe",
    "Keep me safe",
    "keep-me-safe page",
    "make the funds safe",
  ],
  es: [
    "Esperar es seguro",
    "amable y seguro",
    "mantenme a salvo",
    "Mantenme a salvo",
    "fondos a salvo",
  ],
  zh: ["等一等是安全的", "友善和安全", "让我安心", "先保护我"],
  hi: [
    "रुकना सुरक्षित है",
    "दयालु और सुरक्षित",
    "सुरक्षित रहें",
    "मुझे सुरक्षित रखें",
    "इंतज़ार-में-सुरक्षित",
    "क्वांटम कंप्यूटर से सुरक्षित नहीं",
  ],
  ar: [
    "الانتظار آمن",
    "لطيفاً وآمناً",
    "أبقِني آمناً",
    "للإبقاء آمناً",
    "الأموال في أمان",
  ],
  pt: [
    "Esperar é seguro",
    "gentil e seguro",
    "Me proteja enquanto isso",
    "me mantenha seguro",
    "fundos a salvo",
  ],
  fr: [
    "Attendre est sans danger",
    "bienveillant et sûr",
    "gardez-moi en sécurité",
    "fonds à l'abri",
  ],
  ja: ["待つことは安全です", "安全に保つ", "待つあいだの安心", "そのあいだ守って"],
};

describe("wording that used to call something safe", () => {
  it("keeps the wait page URL and renames the visible title", () => {
    const keep = PATHS.find((item) => item.slug === "keep-me-safe");
    expect(keep?.title).toBe("Not yet — habits for the wait");
    expect(MESSAGES.en.keep.metaTitle).toBe("Habits for the wait");
    expect(MESSAGES.en.keep.title).toBe("Habits for the wait.");
    expect(MESSAGES.en.paths.cards.keep.title).toBe("Not yet — habits for the wait.");
    expect(MESSAGES.en.help.sections[1].close).toBe(
      "You do not owe them a reply. Waiting is the calm choice. Rushing is the trick.",
    );
    expect(MESSAGES.en.qa.promisesLead).toBe(
      "These house rules stay pinned at the top. They are how we keep this place kind.",
    );
  });

  it("does not repeat the retired promises in any locale catalog", () => {
    for (const locale of LOCALES) {
      const blob = JSON.stringify(MESSAGES[locale]);
      for (const phrase of RETIRED[locale]) {
        expect(blob.includes(phrase), `${locale} still says “${phrase}”`).toBe(false);
      }
      expect(blob, locale).toContain("/paths/keep-me-safe/");
    }
  });

  it("keeps the same URL in agent notes and drops the old promise", () => {
    const llms = readPublic("llms.txt");
    const full = readPublic("llms-full.txt");
    const spec = readPublic("agent-spec.json");
    const wellKnown = readPublic(".well-known/agent.json");
    for (const text of [llms, full, spec, wellKnown]) {
      expect(text).toContain("/paths/keep-me-safe/");
      expect(text.toLowerCase()).not.toContain("keep me safe");
      expect(text.toLowerCase()).not.toContain("migration safely");
    }
    expect(llms).toContain("habits for the wait");
    expect(full).toContain("habits for the wait");
    expect(spec).toContain("Habits for the wait");
    expect(wellKnown).toContain("Habits for the wait");
  });
});
