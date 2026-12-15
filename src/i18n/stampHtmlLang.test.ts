import { describe, expect, it } from "vitest";
import {
  localeFromOutFile,
  stampHtml,
} from "../../scripts/stamp-html-lang.mjs";

describe("static html lang and dir", () => {
  const shell = '<html lang="en" suppressHydrationWarning><head></head><body>مرحبا</body></html>';

  it("stamps Arabic as rtl and leaves the hydration flag", () => {
    const html = stampHtml(shell, "ar");
    expect(html.startsWith('<html lang="ar" dir="rtl" suppressHydrationWarning>')).toBe(true);
  });

  it("keeps unprefixed English pages as lang=en and ltr", () => {
    expect(localeFromOutFile("index.html")).toBe("en");
    expect(localeFromOutFile("faq/index.html")).toBe("en");
    const html = stampHtml(shell, "en");
    expect(html.startsWith('<html lang="en" dir="ltr" suppressHydrationWarning>')).toBe(true);
  });

  it("reads the locale from the built folder", () => {
    expect(localeFromOutFile("es/qa/index.html")).toBe("es");
    expect(localeFromOutFile("zh/index.html")).toBe("zh");
    expect(localeFromOutFile("ja/faq/index.html")).toBe("ja");
    expect(stampHtml("<html lang=\"en\">", "zh")).toBe('<html lang="zh-Hans" dir="ltr">');
    expect(stampHtml("<html lang=\"en\">", "pt")).toBe('<html lang="pt-BR" dir="ltr">');
  });
});
