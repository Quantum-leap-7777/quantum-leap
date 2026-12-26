import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, type Locale } from "../i18n/locales";
import { getMessages } from "../i18n/messages";
import { richPlain } from "../i18n/richParts";
import { ROUTES } from "./site";

const AREA_IDS = ["ai", "majors", "stocks", "fx", "memes"] as const;
const AUDIENCE_IDS = ["people", "traders", "business"] as const;
const AREA_SHORT_EN = ["AI.", "Majors.", "Stocks.", "FX.", "Memes."] as const;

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

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function guideBlob(locale: Locale): string {
  return JSON.stringify(getMessages(locale).fieldGuide);
}

function linksIn(text: string): string[] {
  return [...text.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
}

describe("ecosystem field guide", () => {
  it("renders five areas and three roles with ordinary HTML and no client script", () => {
    const page = source("../views/FieldGuidePage.tsx");
    const route = source("../app/(en)/field-guide/page.tsx");
    const localeRoute = source("../app/[locale]/field-guide/page.tsx");
    expect(page.startsWith('"use client"')).toBe(false);
    expect(page).toContain("RichText");
    expect(page).not.toContain("dangerouslySetInnerHTML");
    expect(page).toContain("<nav");
    expect(page).toContain('href={`#${area.id}`}');
    expect(page).toContain("{area.short}");
    expect(page).toContain('id={`${area.id}-${audience.id}`}');
    expect(page).not.toContain("field-role-links");
    expect(page).not.toContain('href={`#${area.id}-${audience.id}`}');
    expect(route).toContain('locale="en"');
    expect(localeRoute).toContain("FieldGuidePage");
    expect(ROUTES).toContain("/field-guide/");
    for (const id of AREA_IDS) expect(page).toContain(`"${id}"`);
    for (const id of AUDIENCE_IDS) expect(page).toContain(`"${id}"`);
  });

  it("covers every area and every role in all eight languages", () => {
    for (const locale of LOCALES) {
      const guide = getMessages(locale).fieldGuide;
      expect(guide.areas.map((area) => area.id), locale).toEqual([...AREA_IDS]);
      expect(guide.audiences.map((item) => item.id), locale).toEqual([...AUDIENCE_IDS]);
      expect(guide.title.length, locale).toBeGreaterThan(3);
      expect(guide.lead.length, locale).toBeGreaterThan(20);
      expect(guide.allRoles.length, locale).toBeGreaterThan(2);
      expect(guide.areas.map((area) => area.short), locale).toHaveLength(AREA_IDS.length);
      for (const area of guide.areas) {
        expect(area.short.length, `${locale} ${area.id}`).toBeGreaterThan(1);
        expect(area.short.length, `${locale} ${area.id}`).toBeLessThan(area.title.length);
        expect(area.title.length, `${locale} ${area.id}`).toBeGreaterThan(2);
        expect(area.lead.length, `${locale} ${area.id}`).toBeGreaterThan(20);
        expect(area.audiences.map((item) => item.id), `${locale} ${area.id}`).toEqual([
          ...AUDIENCE_IDS,
        ]);
        for (const audience of area.audiences) {
          const expectedTips = area.id === "fx" && audience.id === "people" ? 5 : 4;
          expect(audience.tips.length, `${locale} ${area.id} ${audience.id}`).toBe(expectedTips);
          for (const tip of audience.tips) {
            expect(tip.length, `${locale} ${area.id}`).toBeGreaterThan(12);
          }
        }
      }
      const found = linksIn(guideBlob(locale));
      expect(found, locale).toContain("/check-link/");
      expect(found, locale).toContain("/verify/");
      expect(found, locale).toContain("/help/");
      expect(found, locale).toContain("/guardrails/");
      for (const href of found) {
        expect(href.startsWith("/"), `${locale} ${href}`).toBe(true);
      }
    }
  });

  it("bolds the critical safety tips and keeps the markers out of the plain text", () => {
    const page = source("../views/FieldGuidePage.tsx");
    expect(page).toContain("text={copy.lead}");
    expect(page).toContain("text={area.lead}");
    expect(page).toContain("text={tip}");
    expect(page).toContain("text={copy.closing}");
    for (const locale of LOCALES) {
      const guide = getMessages(locale).fieldGuide;
      const marked = [
        guide.lead,
        guide.closing,
        ...guide.areas.flatMap((area) => [area.lead, ...area.audiences.flatMap((item) => item.tips)]),
      ].filter((text) => text.includes("**"));
      expect(marked.length, locale).toBeGreaterThan(20);
      for (const text of marked) {
        expect(text.split("**").length % 2, `${locale} ${text}`).toBe(1);
        expect(richPlain(text), locale).not.toContain("**");
      }
      expect(richPlain(guide.lead), locale).not.toContain("**");
      expect(guide.lead, locale).toContain("**");
    }
    const english = getMessages("en").fieldGuide;
    expect(english.areas[3].audiences[0].tips[0]).toContain("USDC");
    expect(english.areas[3].audiences[0].tips[0]).toContain(
      "**Check both the network and the official issuer address before you send or receive a payment.**",
    );
    for (const locale of LOCALES) {
      const tip = getMessages(locale).fieldGuide.areas[3].audiences[0].tips[0];
      expect(tip, locale).toContain("USDC");
      expect(tip, locale).toContain("**");
    }
    expect(english.lead).toContain("**This page never asks for your recovery words (your seed phrase) or your private key.**");
    expect(english.areas[0].lead).toContain("**Never share your recovery words (your seed phrase), your private key, or a login with an AI tool or a bot.**");
    expect(english.areas[4].lead).toContain("**Never sign a blind approve or setApprovalForAll prompt");
    expect(english.areas.map((area) => area.short)).toEqual([...AREA_SHORT_EN]);
    expect(english.allRoles).toBe("All roles");
  });

  it("filters roles with CSS radios, defaults to every role, and adds no client script", () => {
    const page = source("../views/FieldGuidePage.tsx");
    const css = source("../app/globals.css");
    expect(page.startsWith('"use client"')).toBe(false);
    expect(page).toContain('type="radio"');
    expect(page).toContain('name="field-role"');
    expect(page).toContain('id="field-role-all"');
    expect(page).toContain("defaultChecked");
    expect(page).toContain("copy.allRoles");
    expect(page).toContain('data-read="skip"');
    expect(page).toContain("field-audience-${audience.id}");
    for (const id of AUDIENCE_IDS) {
      expect(page).toContain(`field-role-\${audience.id}`);
      expect(css).toContain(`#field-role-${id}:checked`);
      expect(css).toContain(`.field-audience-${id}`);
    }
    expect(css).toContain(".field-guide:has(#field-role-people:checked)");
    expect(css).toContain(".field-guide:has(#field-role-traders:checked)");
    expect(css).toContain(".field-guide:has(#field-role-business:checked)");
    expect(css).toContain("display: none");
    expect(css).toContain(".field-role-filter input:checked + label");
    for (const locale of LOCALES) {
      const guide = getMessages(locale).fieldGuide;
      expect(guide.allRoles, locale).not.toBe(guide.audiences[0].title);
      if (locale !== "en") {
        expect(guide.allRoles, locale).not.toBe("All roles");
        for (const [index, area] of guide.areas.entries()) {
          expect(area.short, `${locale} ${area.id}`).not.toBe(AREA_SHORT_EN[index]);
        }
      }
    }
  });

  it("never calls a coin, a link, or a person safe, and never asks for secrets", () => {
    const english = guideBlob("en").toLowerCase();
    expect(english).not.toMatch(/\bsafe\b/);
    expect(english).not.toMatch(/\bverified\b/);
    expect(english).not.toMatch(/\bguaranteed\b/);
    expect(english).toContain("never asks for your recovery words");
    expect(english).toContain("never hold your funds");
    expect(getMessages("en").nav.field).toBe("Field guide");
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const blob = guideBlob(locale);
      expect(blob, locale).toContain(RECOVERY[locale]);
      expect(blob, locale).toContain(PRIVATE_KEY[locale]);
      expect(blob, locale).toContain("seed phrase");
      expect(blob, locale).toContain("private key");
      expect(getMessages(locale).nav.field, locale).not.toBe("Field guide");
      const header = source(`../i18n/messages/${locale}.ts`);
      expect(header, locale).toContain("MACHINE-DRAFTED TRANSLATION");
    }
  });

  it("links safety, check a link, verify, and the path guides to the field guide", () => {
    const home = source("../views/pages.tsx");
    const scam = source("../views/ScamPage.tsx");
    const verify = source("../views/VerifyPage.tsx");
    expect(home).toContain('pathForLocale("/field-guide/"');
    expect(home).toContain("safety.fieldLink");
    expect(home).toContain('pathForLocale("/guardrails/"');
    expect(home).toContain("safety.guardrailsLink");
    expect(home).not.toContain("m.home.fieldLink");
    expect(home).toContain('pathForLocale("/verify/"');
    expect(home).toContain('pathForLocale("/check-link/"');
    expect(scam).toContain("scam.fieldNote");
    expect(verify).toContain("copy.fieldNote");
    for (const locale of LOCALES) {
      const messages = getMessages(locale);
      expect(messages.safety.fieldLink, locale).toBe(
        locale === "en" ? "Broader money & crypto safety" : messages.safety.fieldLink,
      );
      expect(messages.safety.fieldBody, locale).toContain("**");
      expect(messages.safety.guardrailsBody, locale).toContain("**");
      expect(messages.scam.fieldNote, locale).toContain("/field-guide/");
      expect(messages.scam.fieldNote, locale).toContain("/field-guide/#stocks");
      expect(messages.scam.fieldNote, locale).toContain("/field-guide/#fx");
      expect(messages.scam.fieldNote, locale).toContain("/field-guide/#memes");
      expect(messages.verify.fieldNote, locale).toContain("/field-guide/");
      expect(messages.safety.sections[1].blocks[3], locale).toMatchObject({
        kind: "p",
      });
      const safety = messages.safety.sections[1].blocks[3];
      expect(safety.kind === "p" ? safety.text : "", locale).toContain("/field-guide/");
      expect(messages.walk.steps[4].body, locale).toContain("/field-guide/");
      expect(messages.keep.sections[4].blocks[0], locale).toMatchObject({ kind: "p" });
      const keep = messages.keep.sections[4].blocks[0];
      expect(keep.kind === "p" ? keep.text : "", locale).toContain("/field-guide/");
      expect(JSON.stringify(messages.soon.org), locale).toContain("/field-guide/");
      expect(JSON.stringify(messages.soon.doItMyself), locale).toContain("/field-guide/");
      expect(JSON.stringify(messages.soon.bring), locale).toContain("/field-guide/");
      if (locale !== "en") {
        expect(messages.safety.fieldLink, locale).not.toBe("Broader money & crypto safety");
        expect(messages.scam.reasons.stockOffer, locale).not.toBe(
          getMessages("en").scam.reasons.stockOffer,
        );
      }
    }
  });

  it("puts the field guide in the menu and the footer", () => {
    const header = source("../components/SiteHeader.tsx");
    const footer = source("../components/SiteFooter.tsx");
    const menu = source("./phoneMenu.ts");
    expect(header).toContain('pathForLocale("/field-guide/"');
    expect(header).toContain("messages.nav.field");
    expect(footer).toContain('pathForLocale("/field-guide/"');
    expect(footer).toContain("messages.nav.field");
    expect(menu).toContain('path: "/field-guide/"');
  });
});
