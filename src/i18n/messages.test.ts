import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, type Locale } from "./locales";
import { en } from "./messages/en";
import { MESSAGES } from "./messages";
import { sameMessageShape, stringPaths } from "./shape";

const MAY_MATCH_ENGLISH = new Set([
  "brand.name",
  "meta.siteTitle",
  "nav.faq",
  "faq.metaTitle",
  "footer.sourceBase",
  "footer.sourceSafe",
  "footer.sourceNist",
  "read.normal",
  "read.pause",
  "nav.menu",
  "nav.tobyworld",
  "tobyworld.metaTitle",
  "tobyworld.title",
  "tobyworld.linkTobyworld",
  "tobyworld.linkPond",
  "tobyworld.linkFaucet",
  "tobyworld.linkTobyisms",
  "tobyworld.linkToadvault",
  "tobyworld.linkMerch",
  "tobyworld.tokenomicsTitle",
  "tobyworld.linkX",
  "tobyworld.linkTelegram",
  "about.sections[2].blocks[0].items[0]",
  "about.sections[2].blocks[0].items[2]",
  "about.sections[2].blocks[0].items[3]",
]);

function lookup(root: unknown, path: string): string {
  let current: unknown = root;
  for (const part of path.split(".")) {
    const match = part.match(/^([^[]+)(?:\[(\d+)\])?$/);
    if (!match || !current || typeof current !== "object") {
      throw new Error(path);
    }
    current = (current as Record<string, unknown>)[match[1]];
    if (match[2]) current = (current as unknown[])[Number(match[2])];
  }
  return String(current);
}

describe("message catalogs", () => {
  it("keeps the English safety promise exact", () => {
    expect(en.banner).toBe(
      "We will never ask for your seed phrase or private key, and we never hold your funds.",
    );
  });

  it("gives every locale the same keys as English", () => {
    const paths = stringPaths(en);
    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      const errors = sameMessageShape(en, messages);
      expect(errors, locale).toEqual([]);
      if (locale === "en") continue;
      const identical = paths.filter(
        (path) =>
          lookup(messages, path) === lookup(en, path) &&
          !MAY_MATCH_ENGLISH.has(path) &&
          !path.endsWith(".kind") &&
          !path.endsWith(".tone") &&
          !path.endsWith(".id") &&
          !path.endsWith(".bannerTone"),
      );
      expect(identical, locale).toEqual([]);
      expect(messages.review).toContain(
        "https://origin.cursor.com/git/chad-karl/quantum-leap",
      );
      if (locale === "ar") {
        expect(messages.review).not.toContain("ناطقون");
        expect(messages.review).not.toContain("يراجع هذه الترجمة");
      }
      if (locale === "ja") {
        expect(messages.review).not.toContain("母語");
        expect(messages.review).not.toContain("確認しています");
      }
      if (locale === "es") {
        expect(messages.review).not.toContain("hablantes nativos");
        expect(messages.review).not.toContain("en revisión");
        expect(messages.review).not.toContain("borrador");
      }
      if (locale === "zh") {
        expect(messages.review).not.toContain("母语者");
        expect(messages.review).not.toContain("审阅");
        expect(messages.review).not.toContain("草稿");
      }
      if (locale === "hi") {
        expect(messages.review).not.toContain("देख रहे हैं");
        expect(messages.review).not.toContain("मसौदा");
        expect(messages.review).not.toContain("हिन्दी");
      }
      if (locale === "pt") {
        expect(messages.review).not.toContain("falantes nativos");
        expect(messages.review).not.toContain("revisada");
        expect(messages.review).not.toContain("rascunho");
      }
      if (locale === "fr") {
        expect(messages.review).not.toContain("langue maternelle");
        expect(messages.review).not.toContain("relue");
        expect(messages.review).not.toContain("brouillon");
      }
      expect(messages.banner.length).toBeGreaterThan(20);
    }
  });

  it("uses one recovery-word term in each locale banner and drops old alternatives", () => {
    const recoveryTerm: Record<Exclude<Locale, "en">, string> = {
      es: "frase de recuperación",
      zh: "助记词",
      hi: "सीड फ्रेज़",
      ar: "عبارة الاسترداد",
      pt: "frase de recuperação",
      fr: "phrase secrète de récupération",
      ja: "シードフレーズ",
    };
    const oldAlternatives: Record<Exclude<Locale, "en">, string[]> = {
      es: ["frase semilla", "palabras de recuperación"],
      zh: ["恢复词"],
      hi: ["गुप्त शब्द", "रिकवरी शब्द"],
      ar: ["كلمات الاسترداد"],
      pt: ["frase-semente", "palavras de recuperação"],
      fr: ["mots de récupération"],
      ja: [
        "リカバリーフレーズ",
        "復元用の言葉",
        "復旧用の言葉",
        "回復用の言葉",
      ],
    };

    expect(MESSAGES.en.banner).toContain("seed phrase");
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      expect(MESSAGES[locale].banner, `${locale} banner`).toContain(
        recoveryTerm[locale],
      );
      const blob = JSON.stringify(MESSAGES[locale]);
      for (const old of oldAlternatives[locale]) {
        expect(blob.includes(old), `${locale} still uses “${old}”`).toBe(false);
      }
    }
  });

  it("drops the unused preview-bullet and extra intro keys from every JSON catalog", () => {
    const unused = [
      ...[0, 1, 2, 3, 4].flatMap((index) => [
        `soon.doItMyself.features[${index}]`,
        `soon.bring.features[${index}]`,
        `soon.org.features[${index}]`,
      ]),
      "intro.slides[3].body[2]",
    ];
    expect(unused).toHaveLength(16);
    const live = new Set(stringPaths(en));
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const dict = JSON.parse(
        readFileSync(new URL(`./messages/${locale}.json`, import.meta.url), "utf8"),
      ) as Record<string, string>;
      for (const key of unused) {
        expect(key in dict, `${locale} still has ${key}`).toBe(false);
      }
      const extra = Object.keys(dict).filter((key) => !live.has(key));
      expect(extra, locale).toEqual([]);
    }
  });
});
