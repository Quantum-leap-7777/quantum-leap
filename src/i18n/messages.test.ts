import { describe, expect, it } from "vitest";
import { LOCALES } from "./locales";
import { en } from "./messages/en";
import { MESSAGES } from "./messages";
import { sameMessageShape, stringPaths } from "./shape";

const MAY_MATCH_ENGLISH = new Set([
  "brand.name",
  "meta.siteTitle",
  "brand.phase",
  "nav.faq",
  "faq.metaTitle",
  "samples.exposed.label",
  "samples.contract.label",
  "footer.sourceBase",
  "footer.sourceSafe",
  "footer.sourceNist",
  "notify.placeholder",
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
      expect(messages.banner.length).toBeGreaterThan(20);
    }
  });
});
