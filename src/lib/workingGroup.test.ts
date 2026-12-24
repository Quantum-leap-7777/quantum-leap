import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { getMessages } from "../i18n/messages";
import { WorkingGroupPage } from "../views/WorkingGroupPage";
import { phoneNavLinks } from "./phoneMenu";
import {
  BASE_PQ_ANNOUNCEMENT,
  FOUNDING_MEMBERS,
} from "./workingGroup";

const VERIFIED: readonly (readonly [string, `https://${string}`])[] = [
  ["1inch", "https://1inch.com"],
  ["Aave", "https://aave.com"],
  ["Aero", "https://aerodrome.finance"],
  ["Alchemy", "https://www.alchemy.com"],
  ["Axiom", "https://axiom.trade"],
  ["Bankr", "https://bankr.bot"],
  ["Clearstar", "https://www.clearstar.xyz"],
  ["Coinbase", "https://www.coinbase.com"],
  ["Conduit", "https://www.conduit.xyz"],
  ["Euler", "https://euler.finance"],
  ["Fireblocks", "https://www.fireblocks.com"],
  ["Gauntlet", "https://www.gauntlet.xyz"],
  ["Kyber Network", "https://kyber.network"],
  ["Ledger", "https://www.ledger.com"],
  ["LI.FI", "https://li.fi"],
  ["Moonwell", "https://moonwell.fi"],
  ["Morpho", "https://morpho.org"],
  ["Multipli", "https://multipli.fi"],
  ["Phantom", "https://phantom.com"],
  ["Privy", "https://www.privy.io"],
  ["Pyth", "https://www.pyth.network"],
  ["Quicknode", "https://www.quicknode.com"],
  ["Rainbow", "https://rainbow.me"],
  ["RedStone", "https://www.redstone.finance"],
  ["Relay", "https://relay.link"],
  ["Sky", "https://sky.money"],
  ["Spark", "https://spark.finance"],
  ["Steakhouse Financial", "https://www.steakhouse.financial"],
  ["Tenderly", "https://tenderly.co"],
  ["Turnkey", "https://www.turnkey.com"],
  ["Uniswap", "https://uniswap.org"],
  ["Veranta", "https://www.veranta.xyz"],
  ["Wirex", "https://www.wirexapp.com"],
];

const RECOVERY: Record<Exclude<(typeof LOCALES)[number], "en">, string> = {
  es: "frase de recuperación",
  zh: "助记词",
  hi: "सीड फ्रेज़",
  ar: "عبارة الاسترداد",
  pt: "frase de recuperação",
  fr: "phrase secrète de récupération",
  ja: "シードフレーズ",
};

const PRIVATE_KEY: Record<Exclude<(typeof LOCALES)[number], "en">, string> = {
  es: "clave privada",
  zh: "私钥",
  hi: "प्राइवेट की",
  ar: "المفتاح الخاص",
  pt: "chave privada",
  fr: "clé privée",
  ja: "秘密鍵",
};

describe("working group page", () => {
  it("lists the 33 founding members in order, each with one verified https site", () => {
    expect(FOUNDING_MEMBERS).toHaveLength(33);
    expect(FOUNDING_MEMBERS.map((member) => [member.name, member.href])).toEqual(
      VERIFIED.map(([name, href]) => [name, href]),
    );
    const names = FOUNDING_MEMBERS.map((member) => member.name);
    expect(new Set(names).size).toBe(33);
    const sorted = [...names].sort((a, b) =>
      a.localeCompare(b, "en", { sensitivity: "base", numeric: true }),
    );
    expect(names).toEqual(sorted);
    for (const href of FOUNDING_MEMBERS.map((member) => member.href)) {
      expect(href).toMatch(/^https:\/\/[a-z0-9.-]+$/);
    }
  });

  it("shows the announcement, the safety note, and every official link", () => {
    const html = renderToStaticMarkup(createElement(WorkingGroupPage, { locale: "en" }));
    expect(html).toContain(BASE_PQ_ANNOUNCEMENT);
    expect(html).toContain("Being listed here is not an endorsement.");
    expect(html).toContain("recovery words (seed phrase)");
    expect(html).toContain("private key");
    expect(html).toContain("migration");
    expect(html).not.toContain("http://");
    const blanks = html.match(/target="_blank"/g) ?? [];
    expect(blanks).toHaveLength(34);
    const rels = html.match(/rel="noopener noreferrer"/g) ?? [];
    expect(rels).toHaveLength(34);
    for (const [name, href] of VERIFIED) {
      expect(html).toContain(`>${name}<`);
      expect(html).toContain(`href="${href}"`);
    }
  });

  it("keeps Latin member names in bdi so Arabic stays readable", () => {
    const html = renderToStaticMarkup(createElement(WorkingGroupPage, { locale: "ar" }));
    expect(html.match(/<bdi>/g)).toHaveLength(33);
    expect(html).toContain("عبارة الاسترداد");
    expect(html).toContain("(seed phrase)");
    expect(html).toContain("(private key)");
  });

  it("translates the menu label and the safety note, and links without JavaScript", () => {
    const english = getMessages("en");
    for (const locale of LOCALES) {
      const link = phoneNavLinks(locale).find((item) => item.id === "working");
      expect(link?.href).toBe(
        locale === "en" ? "/working-group/" : `/${locale}/working-group/`,
      );
      const messages = getMessages(locale);
      expect(messages.nav.working.trim().length).toBeGreaterThan(0);
      expect(messages.working.safety).toContain("seed phrase");
      expect(messages.working.safety).toContain("private key");
      if (locale === "en") continue;
      expect(messages.working.safety).toContain("(seed phrase)");
      expect(messages.working.safety).toContain("(private key)");
      expect(messages.nav.working).not.toBe(english.nav.working);
      expect(messages.working.lead).not.toBe(english.working.lead);
      expect(messages.working.safety).not.toBe(english.working.safety);
      expect(messages.working.safety).toContain(RECOVERY[locale]);
      expect(messages.working.safety).toContain(PRIVATE_KEY[locale]);
    }
    const footer = readFileSync(
      new URL("../components/SiteFooter.tsx", import.meta.url),
      "utf8",
    );
    const header = readFileSync(
      new URL("../components/SiteHeader.tsx", import.meta.url),
      "utf8",
    );
    expect(footer).toContain("messages.nav.working");
    expect(header).toContain('pathForLocale("/working-group/", locale)');
    expect(header).toContain("<details");
    expect(header).toContain("<summary");
  });

  it("keeps the member list off the home page module graph", () => {
    const slices = readFileSync(new URL("../i18n/slices.ts", import.meta.url), "utf8");
    const pages = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../app/(en)/page.tsx", import.meta.url), "utf8");
    expect(slices).not.toContain("workingGroup");
    expect(slices).not.toContain("FOUNDING_MEMBERS");
    expect(pages).not.toContain("WorkingGroup");
    expect(home).not.toContain("WorkingGroup");
    expect(home).not.toContain("workingGroup");
  });

  it("keeps the Japanese working-group heading wording and the phone fit rule", () => {
    expect(getMessages("ja").working.title).toBe("これに取り組んでいる人。");
    const html = renderToStaticMarkup(createElement(WorkingGroupPage, { locale: "ja" }));
    expect(html).toContain('<h1 class="working-title">これに取り組んでいる人。</h1>');
    expect(getMessages("ja").working.lead).toBe(
      "2026年12月17日、Base は創設メンバー 33 団体によるポスト量子ワーキンググループを発表しました。Base のエコシステムにポスト量子アカウントを届けるための取り組みです。",
    );
    expect(html).toContain('class="lead working-lead"');
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(css).toContain("html:lang(ja) h1.working-title");
    expect(css).toContain("font-size: 1.72rem");
    expect(css).toContain("html:lang(ja) p.working-lead");
    expect(css).toContain("font-size: 0.9375rem");
  });
});
