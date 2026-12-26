import { describe, expect, it } from "vitest";
import {
  HOME_FIRST_LOAD_JS_LIMIT_KB,
  REQUIRED_NEXT_VERSION,
  homeFirstLoadJsExceedsLimit,
  parseHomeFirstLoadJs,
} from "./firstLoadJs";

const SAMPLE_BUILD = `
Route (app)                                 Size  First Load JS
┌ ○ /                                      128 B         116 kB
├ ○ /_not-found                            135 B         103 kB
├ ● /[locale]                              127 B         116 kB
├ ○ /about                                 128 B         116 kB
+ First Load JS shared by all             103 kB
`;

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
    expect(
      homeFirstLoadJsExceedsLimit(SAMPLE_BUILD.replace("116 kB", "116.1 kB")),
    ).toBe(true);
    expect(
      homeFirstLoadJsExceedsLimit(SAMPLE_BUILD.replace("116 kB", "115 kB")),
    ).toBe(false);
  });
});
