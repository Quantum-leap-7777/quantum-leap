import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { getMessages } from "../i18n/messages";
import { phoneNavLinks } from "./phoneMenu";
import { ROUTES } from "./site";

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

describe("share invite page", () => {
  it("lists the share route and keeps the builder on this page only", () => {
    expect(ROUTES).toContain("/share/");
    const page = source("../views/SharePage.tsx");
    const builder = source("../components/ShareInviteBuilder.tsx");
    expect(page).toContain("ShareInviteBuilder");
    expect(page).toContain("airy-panel");
    expect(page).toContain("share-nested");
    expect(page).toContain("forumCategoryUrl");
    expect(page).not.toContain("forumBaseUrl");
    expect(page).not.toContain("dangerouslySetInnerHTML");
    expect(builder).toContain("buildFromInviteUrl");
    expect(builder).toContain("FROM_NAME_MAX");
    expect(builder).toContain("maxLength={FROM_NAME_MAX}");
    expect(builder).not.toContain("maxLength={48}");
    expect(builder).toContain("window.location.origin");
    expect(builder).not.toContain("dangerouslySetInnerHTML");
    expect(builder).not.toContain("localStorage");
    expect(builder).not.toContain("document.cookie");
  });

  it("translates the page and keeps the privacy note in every locale", () => {
    const english = getMessages("en");
    expect(english.share.privacy).toContain("#from=");
    expect(english.share.welcome).toContain("{name}");
    expect(english.share.welcome).toContain("Shared with you by");
    for (const locale of LOCALES) {
      const messages = getMessages(locale);
      const link = phoneNavLinks(locale).find((item) => item.id === "share");
      expect(link?.href).toBe(locale === "en" ? "/share/" : `/${locale}/share/`);
      expect(messages.nav.share.trim().length).toBeGreaterThan(0);
      expect(messages.share.title.endsWith(".") || messages.share.title.endsWith("。") || messages.share.title.endsWith("।")).toBe(true);
      expect(messages.share.privacy).toContain("#from=");
      expect(messages.share.welcome).toContain("{name}");
      expect(JSON.stringify(messages.share).toLowerCase()).not.toContain("tobyworld");
      if (locale === "en") continue;
      expect(messages.share.lead).not.toBe(english.share.lead);
      expect(messages.share.privacy).not.toBe(english.share.privacy);
      expect(messages.share.welcome).not.toBe(english.share.welcome);
    }
  });

  it("puts Share in the menu and the footer", () => {
    const header = source("../components/SiteHeader.tsx");
    const footer = source("../components/SiteFooter.tsx");
    const menu = source("./phoneMenu.ts");
    expect(header).toContain('pathForLocale("/share/"');
    expect(header).toContain("messages.nav.share");
    expect(footer).toContain('pathForLocale("/share/"');
    expect(footer).toContain("messages.nav.share");
    expect(menu).toContain('path: "/share/"');
  });
});
