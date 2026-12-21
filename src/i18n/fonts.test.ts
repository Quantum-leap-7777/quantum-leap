import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ja from "./messages/ja.json";
import { headingText, isHeadingKey } from "../../scripts/heading-glyphs.mjs";
import { localeFontLinks } from "./fonts";

describe("locale font stylesheets", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

  it("keeps CJK and Devanagari font files off the shared stylesheet", () => {
    expect(css).not.toContain("noto-sans-sc");
    expect(css).not.toContain("noto-sans-jp");
    expect(css).not.toContain("noto-sans-arabic");
    expect(css).not.toContain("noto-sans-devanagari");
    expect(css).not.toContain("m-plus-rounded");
    expect(css).not.toContain("baloo-2");
    expect(css).not.toContain("fredoka-latin");
    expect(css).toContain("/fonts/files/nunito-latin-400-normal.woff2");
    expect(css).toContain("/fonts/files/nunito-latin-600-normal.woff2");
    expect(css).not.toContain("@fontsource/nunito");
  });

  it("preloads the intro sentence on Latin pages, and no CJK body file", () => {
    expect(localeFontLinks("en")).toEqual({
      stylesheets: ["/fonts/latin.css"],
      preload: ["/fonts/files/nunito-latin-600-normal.woff2"],
    });
    expect(localeFontLinks("es").stylesheets).toEqual(["/fonts/latin.css"]);
    expect(localeFontLinks("pt").preload).toEqual([
      "/fonts/files/nunito-latin-600-normal.woff2",
    ]);
    expect(localeFontLinks("fr").stylesheets).toEqual(["/fonts/latin.css"]);
    expect(localeFontLinks("hi").preload).toEqual([
      "/fonts/files/baloo-2-devanagari-500-normal.woff2",
    ]);
    expect(localeFontLinks("ja")).toEqual({ stylesheets: ["/fonts/ja.css"], preload: [] });
    expect(localeFontLinks("zh")).toEqual({ stylesheets: [], preload: [] });
    expect(localeFontLinks("ar")).toEqual({ stylesheets: ["/fonts/ar.css"], preload: [] });
  });

  it("keeps CJK body text on the system face and still swaps webfonts", () => {
    expect(css).not.toContain('"Noto Sans JP"');
    expect(css).not.toContain('"Noto Sans SC"');
    expect(css).toContain("Hiragino Sans");
    expect(css).toContain("PingFang SC");
    expect(css).toContain("font-display: swap");
    expect(css).toContain("unicode-range:");
    const script = readFileSync(new URL("../../scripts/extract-locale-fonts.mjs", import.meta.url), "utf8");
    expect(script).not.toContain("noto-sans-jp");
    expect(script).not.toContain("noto-sans-sc");
    expect(script).toContain("m-plus-rounded-1c");
    expect(script).toContain('`${weight}.css`');
    expect(script).toContain('"400"');
    expect(script).toContain('"700"');
    expect(script).toContain("rangeHits");
    expect(script).not.toContain("noto-sans-jp");
  });

  it("draws headings in the rounded face and leaves the banner and check result in the body face", () => {
    expect(css).toContain('font-family: var(--heading)');
    expect(css).toMatch(/\.safety-banner[\s\S]*font-family: var\(--font\)/);
    expect(css).toMatch(/\.result h3[\s\S]*font-family: var\(--font\)/);
  });
});

describe("Japanese heading subset", () => {
  it("includes the hero and the brand name, and skips body paragraphs", () => {
    expect(isHeadingKey("home.title")).toBe(true);
    expect(isHeadingKey("brand.name")).toBe(true);
    expect(isHeadingKey("faq.sections[0].blocks[1].text")).toBe(true);
    expect(isHeadingKey("home.lead")).toBe(false);
    expect(isHeadingKey("checker.resultTitle.fresh")).toBe(false);
    const text = headingText(ja);
    expect(text).toContain(ja["home.title"]);
    expect(text).toContain("Quantum-Safe Switch");
    expect(text).not.toContain(ja["home.lead"]);
  });
});
