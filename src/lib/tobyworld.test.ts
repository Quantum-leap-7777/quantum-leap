import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { getMessages } from "../i18n/messages";
import { phoneNavLinks } from "./phoneMenu";
import { ROUTES } from "./site";
import { TOBY_LP_PROOF, TOBYWORLD_LINKS } from "./tobyworld";

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

describe("Tobyworld reference page", () => {
  it("lists the supply notes and official https links", () => {
    expect(TOBY_LP_PROOF).toBe(
      "https://basescan.org/tx/0xbf757edbef9d49d710930cfb07d99d77067bee0f6d06f69d1dc7c47899b438f3",
    );
    expect(TOBYWORLD_LINKS.map((link) => link.href)).toEqual([
      "https://tobyworld.app",
      "https://tobyworld.app/world/",
      "https://tobyworld.app/faucet",
      "https://opensea.io/collection/tobyworld-canonical-lore-land-deeds/overview",
      "https://www.tobyisms.com/",
      "https://toadvault.xyz",
      "https://slice.so/store/2223",
      "https://x.com/Tobyonbase",
      "https://t.me/toadgang",
    ]);
    for (const href of TOBYWORLD_LINKS.map((link) => link.href)) {
      expect(href.startsWith("https://")).toBe(true);
    }
    expect(ROUTES).toContain("/tobyworld/");
  });

  it("keeps the page read-only, with no displayed contract address and new-tab official links", () => {
    const page = source("../views/TobyworldPage.tsx");
    const route = source("../app/(en)/tobyworld/page.tsx");
    const localeRoute = source("../app/[locale]/tobyworld/page.tsx");
    const constants = source("./tobyworld.ts");
    expect(page).not.toContain("TOBY_CONTRACT");
    expect(page).not.toContain("CopyContractButton");
    expect(page).not.toContain("0xb8D98a102b0079B69FFbc760C8d857A31653e56e");
    expect(page).toContain('target="_blank"');
    expect(page).toContain('rel="noopener noreferrer"');
    expect(page).toContain("official-links");
    expect(page).not.toContain("http://");
    expect(constants).not.toContain("0xb8D98a102b0079B69FFbc760C8d857A31653e56e");
    expect(route).toContain("TobyworldPage");
    expect(localeRoute).toContain("TobyworldPage");
    const english = getMessages("en").tobyworld;
    expect(english.readOnly).toContain("never connects a wallet or handles trades");
    expect(english.contractNote).toContain(
      "Verify any contract address directly on the official Tobyworld site",
    );
    expect(english.tokenomicsLead).toContain("420,000,000,000,000");
    expect(english.allocation[0]).toContain("1.42 million");
    expect(english.allocation[1]).toContain(TOBY_LP_PROOF);
    expect(english.ecosystemLead).toContain("$TABOSHI");
    expect(english.ecosystemLead).toContain("$PATIENCE");
    expect(english.deeds).toContain("2,869");
    expect(JSON.stringify(english)).not.toContain("0xb8D98a102b0079B69FFbc760C8d857A31653e56e");
  });

  it("translates the page, keeps the official-site reminder, and stays off the home module graph", () => {
    const english = getMessages("en");
    for (const locale of LOCALES) {
      const link = phoneNavLinks(locale).find((item) => item.id === "tobyworld");
      expect(link?.href).toBe(locale === "en" ? "/tobyworld/" : `/${locale}/tobyworld/`);
      const messages = getMessages(locale);
      expect(messages.nav.tobyworld.trim().length).toBeGreaterThan(0);
      expect(messages.tobyworld.readOnly).toContain("**");
      expect(messages.tobyworld.contractNote).toContain("**");
      expect(JSON.stringify(messages.tobyworld)).toContain(TOBY_LP_PROOF);
      expect(JSON.stringify(messages.tobyworld)).not.toContain(
        "0xb8D98a102b0079B69FFbc760C8d857A31653e56e",
      );
      if (locale === "en") continue;
      expect(messages.tobyworld.lead).not.toBe(english.tobyworld.lead);
      expect(messages.tobyworld.readOnly).not.toBe(english.tobyworld.readOnly);
      expect(messages.tobyworld.contractNote).not.toBe(english.tobyworld.contractNote);
    }
    const slices = source("../i18n/slices.ts");
    const pages = source("../views/pages.tsx");
    const home = source("../app/(en)/page.tsx");
    expect(slices).not.toContain("tobyworld");
    expect(pages).not.toContain("Tobyworld");
    expect(home).not.toContain("Tobyworld");
    expect(home).not.toContain("/tobyworld/");
  });

  it("puts Tobyworld in the menu and the footer", () => {
    const header = source("../components/SiteHeader.tsx");
    const footer = source("../components/SiteFooter.tsx");
    const menu = source("./phoneMenu.ts");
    expect(header).toContain('pathForLocale("/tobyworld/"');
    expect(header).toContain("messages.nav.tobyworld");
    expect(footer).toContain('pathForLocale("/tobyworld/"');
    expect(footer).toContain("messages.nav.tobyworld");
    expect(menu).toContain('path: "/tobyworld/"');
  });
});
