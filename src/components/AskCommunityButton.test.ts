import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { forumCategoryUrl, FORUM_CATEGORY_PATH } from "../lib/forum";
import { AskCommunityButton } from "./AskCommunityButton";

describe("Ask the community", () => {
  it("links to the English Discourse category in a new tab", () => {
    const href = forumCategoryUrl("en");
    const html = renderToStaticMarkup(
      createElement(AskCommunityButton, { label: "Ask the community", href }),
    );
    expect(html).toContain("<a");
    expect(html).toContain(`href="${href}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Ask the community");
    expect(html).not.toContain("disabled");
    expect(html).not.toContain("<button");
  });

  it("maps every site language to its Discourse category", () => {
    expect(FORUM_CATEGORY_PATH).toEqual({
      en: "/c/english/3",
      es: "/c/espanol/4",
      zh: "/c/chinese/5",
      hi: "/c/hindi/6",
      ar: "/c/arabic/7",
      pt: "/c/portugues/8",
      fr: "/c/francais/9",
      ja: "/c/japanese/10",
    });
    for (const locale of LOCALES) {
      expect(forumCategoryUrl(locale)).toBe(
        `https://quantum-safe-switch.discourse.group${FORUM_CATEGORY_PATH[locale]}`,
      );
    }
  });
});
