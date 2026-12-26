import { describe, expect, it } from "vitest";
import {
  LOCALE_META,
  LOCALES,
  dirFor,
  htmlLang,
  isHomePath,
  localeBootScript,
  localeFromPath,
  matchBrowserLocale,
  movePickerIndex,
  pathForLocale,
  stripLocale,
} from "./locales";

describe("language picker and default locale", () => {
  it("shows every launch language in its own script", () => {
    expect(LOCALES.map((code) => LOCALE_META[code].nativeName)).toEqual([
      "English",
      "Español",
      "中文（简体）",
      "हिन्दी",
      "العربية",
      "Português (Brasil)",
      "Français",
      "日本語",
    ]);
    expect(LOCALE_META.ar.dir).toBe("rtl");
    expect(LOCALES.filter((code) => LOCALE_META[code].status === "source")).toEqual([
      "en",
    ]);
  });

  it("defaults from the browser list and falls back to English", () => {
    expect(matchBrowserLocale(["es-MX", "en"])).toBe("es");
    expect(matchBrowserLocale(["pt-BR"])).toBe("pt");
    expect(matchBrowserLocale(["pt-PT", "en"])).toBe("pt");
    expect(matchBrowserLocale(["zh-CN"])).toBe("zh");
    expect(matchBrowserLocale(["zh-Hans"])).toBe("zh");
    expect(matchBrowserLocale(["zh-TW", "en"])).toBe("en");
    expect(matchBrowserLocale(["zh-Hant"])).toBe("en");
    expect(matchBrowserLocale(["fr-CA"])).toBe("fr");
    expect(matchBrowserLocale(["hi-IN"])).toBe("hi");
    expect(matchBrowserLocale(["ar"])).toBe("ar");
    expect(matchBrowserLocale(["ja"])).toBe("ja");
    expect(matchBrowserLocale(["de", "nl"])).toBe("en");
    expect(matchBrowserLocale([])).toBe("en");
  });

  it("builds locale URLs and keeps English unprefixed", () => {
    expect(localeFromPath("/es/faq/")).toBe("es");
    expect(localeFromPath("/faq/")).toBeNull();
    expect(stripLocale("/ja/paths/keep-me-safe/#deploy-first")).toBe(
      "/paths/keep-me-safe/#deploy-first",
    );
    expect(pathForLocale("/faq/", "ar")).toBe("/ar/faq/");
    expect(pathForLocale("/es/faq/", "en")).toBe("/faq/");
    expect(pathForLocale("/es/faq/#passkeys", "ja")).toBe("/ja/faq/#passkeys");
    expect(pathForLocale("/", "hi")).toBe("/hi/");
    expect(pathForLocale("/ar/", "en")).toBe("/");
    expect(pathForLocale("/_not-found/", "en")).toBe("/");
    expect(pathForLocale("/_not-found/", "es")).toBe("/es/");
    expect(pathForLocale("/_not-found/", "zh")).toBe("/zh/");
    expect(pathForLocale("/_not-found/", "hi")).toBe("/hi/");
    expect(pathForLocale("/_not-found/", "ar")).toBe("/ar/");
    expect(pathForLocale("/_not-found/", "pt")).toBe("/pt/");
    expect(pathForLocale("/_not-found/", "fr")).toBe("/fr/");
    expect(pathForLocale("/_not-found/", "ja")).toBe("/ja/");
    expect(pathForLocale("/es/_not-found/", "ja")).toBe("/ja/");
    expect(pathForLocale("/faq/", "es")).toBe("/es/faq/");
    expect(isHomePath("/es/")).toBe(true);
    expect(isHomePath("/es/faq/")).toBe(false);
    expect(htmlLang("zh")).toBe("zh-Hans");
    expect(htmlLang("pt")).toBe("pt-BR");
    expect(dirFor("ar")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
  });

  it("moves the picker highlight with the keyboard", () => {
    expect(movePickerIndex(0, "ArrowDown", 8)).toBe(1);
    expect(movePickerIndex(7, "ArrowDown", 8)).toBe(0);
    expect(movePickerIndex(0, "ArrowUp", 8)).toBe(7);
    expect(movePickerIndex(3, "Home", 8)).toBe(0);
    expect(movePickerIndex(3, "End", 8)).toBe(7);
    expect(movePickerIndex(3, "Enter", 8)).toBeNull();
  });

  it("boots from localStorage without cookies or a network call", () => {
    const script = localeBootScript();
    expect(script).toContain("localStorage");
    expect(script).not.toContain("document.cookie");
    expect(script).not.toContain("fetch(");
    expect(script).toContain("navigator.languages");
    for (const code of LOCALES) expect(script).toContain(`"${code}"`);
    expect(script).toContain("zh-Hans");
    expect(script).toContain("pt-BR");
  });
});
