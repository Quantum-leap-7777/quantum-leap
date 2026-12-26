import { describe, expect, it } from "vitest";
import {
  HOME_FIRST_LOAD_JS_LIMIT_KB,
  REQUIRED_NEXT_VERSION,
  homeFirstLoadJsExceedsLimit,
  parseHomeFirstLoadJs,
  parseSizeToken,
} from "../../scripts/first-load-js.mjs";

const SAMPLE_BUILD = `
Route (app)                                 Size  First Load JS
┌ ○ /                                      128 B         116 kB
├ ○ /_not-found                            135 B         103 kB
├ ● /[locale]                              127 B         116 kB
├ ○ /about                                 128 B         116 kB
+ First Load JS shared by all             103 kB
`;

function homeBuild(firstLoad: string): string {
  return SAMPLE_BUILD.replace("116 kB", firstLoad);
}

describe("Home First Load JS guard", () => {
  it("reads the exact Home (`/`) row from Next.js build output", () => {
    expect(parseHomeFirstLoadJs(SAMPLE_BUILD)).toEqual({
      raw: "116 kB",
      kilobytes: 116,
    });
    expect(HOME_FIRST_LOAD_JS_LIMIT_KB).toBe(116);
    expect(REQUIRED_NEXT_VERSION).toBe("15.5.29");
  });

  it("does not treat another route as Home", () => {
    const withoutHome = SAMPLE_BUILD.replace("┌ ○ /                                      128 B         116 kB\n", "");
    expect(() => parseHomeFirstLoadJs(withoutHome)).toThrow(/Home/);
  });

  it("fails only when Home First Load JS exceeds 116 kB", () => {
    expect(homeFirstLoadJsExceedsLimit(SAMPLE_BUILD)).toBe(false);
    expect(homeFirstLoadJsExceedsLimit(homeBuild("116.1 kB"))).toBe(true);
    expect(homeFirstLoadJsExceedsLimit(homeBuild("115 kB"))).toBe(false);
  });

  it("parses MB and GB instead of falling back to the route Size column", () => {
    expect(parseHomeFirstLoadJs(homeBuild("1.2 MB"))).toEqual({
      raw: "1.2 MB",
      kilobytes: 1200,
    });
    expect(parseHomeFirstLoadJs(homeBuild("1.2 MB")).raw).not.toBe("128 B");
    expect(homeFirstLoadJsExceedsLimit(homeBuild("1.2 MB"))).toBe(true);
    expect(parseSizeToken("1.5 GB")).toEqual({
      raw: "1.5 GB",
      kilobytes: 1_500_000,
    });
    expect(homeFirstLoadJsExceedsLimit(homeBuild("1.5 GB"))).toBe(true);
  });

  it("parses thousands commas in First Load JS", () => {
    expect(parseHomeFirstLoadJs(homeBuild("1,116 kB"))).toEqual({
      raw: "1,116 kB",
      kilobytes: 1116,
    });
    expect(homeFirstLoadJsExceedsLimit(homeBuild("1,116 kB"))).toBe(true);
  });

  it("rejects N/A instead of falling back to the route Size column", () => {
    expect(() => parseHomeFirstLoadJs(homeBuild("N/A kB"))).toThrow(/unavailable|N\/A/);
    expect(() => parseHomeFirstLoadJs(homeBuild("N/A"))).toThrow(/unavailable|N\/A/);
    expect(() => parseSizeToken("N/A kB")).toThrow(/unavailable|N\/A/);
  });
});
