import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, type Locale } from "../i18n/locales";
import { getMessages } from "../i18n/messages";

const HELP_SECTION_IDS = [
  "recovery-words",
  "someone-asking",
  "scammed",
  "lost-device",
  "signed",
  "wrong-address",
] as const;

const OFFICIAL_LINKS = new Set([
  "https://reportfraud.ftc.gov/",
  "https://www.ic3.gov/",
  "https://ethereum.org/guides/how-to-revoke-token-access/",
]);

const RECOVERY: Record<Exclude<Locale, "en">, string> = {
  es: "frase de recuperación",
  zh: "助记词",
  hi: "सीड फ्रेज़",
  ar: "عبارة الاسترداد",
  pt: "frase de recuperação",
  fr: "phrase secrète de récupération",
  ja: "シードフレーズ",
};

const PRIVATE_KEY: Record<Exclude<Locale, "en">, string> = {
  es: "clave privada",
  zh: "私钥",
  hi: "प्राइवेट की",
  ar: "المفتاح الخاص",
  pt: "chave privada",
  fr: "clé privée",
  ja: "秘密鍵",
};

function helpBlob(locale: Locale): string {
  return JSON.stringify(getMessages(locale).help);
}

function linksIn(text: string): string[] {
  return [...text.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
}

describe("what to do if", () => {
  it("renders six anchored situations in every locale, with no new client script", () => {
    const page = readFileSync(new URL("../views/HelpPage.tsx", import.meta.url), "utf8");
    const route = readFileSync(new URL("../app/(en)/help/page.tsx", import.meta.url), "utf8");
    expect(page.startsWith('"use client"')).toBe(false);
    expect(page).toContain("<details");
    expect(page).toContain("<summary>");
    expect(page).toContain("<ol");
    expect(route).toContain('locale="en"');
    for (const id of HELP_SECTION_IDS) {
      expect(page).toContain(`"${id}"`);
    }

    for (const locale of LOCALES) {
      const help = getMessages(locale).help;
      expect(help.sections, locale).toHaveLength(HELP_SECTION_IDS.length);
      expect(help.title.length, locale).toBeGreaterThan(4);
      expect(help.lead.length, locale).toBeGreaterThan(20);
      for (const section of help.sections) {
        expect(section.steps.length, `${locale} ${section.title}`).toBeGreaterThanOrEqual(3);
        expect(section.close.length, locale).toBeGreaterThan(10);
      }
      const found = linksIn(helpBlob(locale));
      expect(found.length, locale).toBeGreaterThan(0);
      for (const href of found) {
        const ok = href.startsWith("/") || OFFICIAL_LINKS.has(href);
        expect(ok, `${locale} link ${href}`).toBe(true);
      }
    }
  });

  it("says the site never wants recovery words or a private key", () => {
    const english = helpBlob("en");
    expect(english).toContain("never asks for your recovery words or your private key");
    expect(english).toContain("Never type the words into a website");
    expect(english).toContain("Do not pay anyone who says they can get it back");
    expect(english).not.toMatch(/revoke\.cash|etherscan\.io|metamask/i);
    expect(english.toLowerCase()).not.toContain("type your passkey");
    expect(english.toLowerCase()).not.toContain("paste your seed");
    const home = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    expect(home).toContain('pathForLocale("/help/"');
    expect(home).toContain("m.home.helpLink");
  });

  it("says shared words can move funds right away, before anything else", () => {
    const section = getMessages("en").help.sections[0];
    expect(section.steps[0]).toBe(
      "Anyone who has your recovery words (your seed phrase) or your private key can move the funds right away. **Move what is left to a new wallet, with new words, before you do anything else.**",
    );
    expect(section.steps[1]).toContain("including this site");
    expect(section.steps[3]).toContain("Do it now, yourself");
    expect(section.close).toContain("never ask you for the old words");
  });

  it("covers a lost passkey wallet that has no 12 words", () => {
    const section = getMessages("en").help.sections[3];
    const blob = [...section.steps, section.close].join("\n");
    expect(blob).toContain("Coinbase Smart Wallet");
    expect(blob).toContain("no 12 or 24 words");
    expect(blob).toContain("Apple or Google account");
    expect(blob).toContain("follow its own steps");
    expect(blob).toContain("never asks for the passkey");
    expect(blob).toContain("Never type the words into a website");
    expect(blob).toContain("this page cannot create one");
    expect(section.close).toContain("passkey is still in your Apple or Google account");
  });

  it("uses each locale's wallet words for recovery words and the private key", () => {
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const help = getMessages(locale).help;
      const blob = helpBlob(locale);
      expect(blob, locale).toContain(RECOVERY[locale]);
      expect(blob, locale).toContain(PRIVATE_KEY[locale]);
      expect(blob, locale).toContain("seed phrase");
      expect(blob, locale).toContain("private key");
      const shared = [...help.sections[0].steps, help.sections[0].close].join("\n");
      expect(shared, locale).toContain(RECOVERY[locale]);
      expect(shared, locale).toContain(PRIVATE_KEY[locale]);
      const lost = [...help.sections[3].steps, help.sections[3].close].join("\n");
      expect(lost, locale).toContain("Coinbase Smart Wallet");
      expect(lost, locale).toContain("passkey");
      expect(lost, locale).toContain("Apple");
      expect(lost, locale).toContain("Google");
      const header = readFileSync(new URL(`../i18n/messages/${locale}.ts`, import.meta.url), "utf8");
      expect(header, locale).toContain("MACHINE-DRAFTED TRANSLATION");
      expect(header, locale).toContain("Needs review by a native speaker");
    }
  });
});
