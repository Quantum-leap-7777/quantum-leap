import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fontStylesheet } from "./fonts";

describe("locale font stylesheets", () => {
  it("keeps Chinese and Japanese font CSS off Latin pages", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(css).not.toContain("noto-sans-sc");
    expect(css).not.toContain("noto-sans-jp");
    expect(css).not.toContain("noto-sans-arabic");
    expect(css).not.toContain("noto-sans-devanagari");
    expect(css).toContain("nunito/latin-400.css");
    expect(fontStylesheet("en")).toBeNull();
    expect(fontStylesheet("es")).toBeNull();
    expect(fontStylesheet("pt")).toBeNull();
    expect(fontStylesheet("fr")).toBeNull();
    expect(fontStylesheet("ja")).toBe("/fonts/ja.css");
    expect(fontStylesheet("zh")).toBe("/fonts/zh.css");
    expect(fontStylesheet("ar")).toBe("/fonts/ar.css");
    expect(fontStylesheet("hi")).toBe("/fonts/hi.css");
  });
});
