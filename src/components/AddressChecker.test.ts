import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ensArrowForDir, ensResolutionText } from "../lib/ensArrow";

const ENS = "vitalik.eth";
const ADDRESS = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

describe("ENS resolution arrow", () => {
  it("renders the LTR arrow between the ENS name and the address", () => {
    expect(ensArrowForDir("ltr")).toBe("→");
    expect(ensResolutionText(ENS, ADDRESS, "ltr")).toBe(`${ENS} → ${ADDRESS}`);
    expect(ensResolutionText(ENS, ADDRESS, "ltr")).not.toContain("←");
  });

  it("renders the RTL arrow between the ENS name and the address", () => {
    expect(ensArrowForDir("rtl")).toBe("←");
    expect(ensResolutionText(ENS, ADDRESS, "rtl")).toBe(`${ENS} ← ${ADDRESS}`);
    expect(ensResolutionText(ENS, ADDRESS, "rtl")).not.toContain("→");
  });

  it("omits the arrow when the check was not an ENS name", () => {
    expect(ensResolutionText(undefined, ADDRESS, "rtl")).toBe(ADDRESS);
  });

  it("uses the page direction when the checker shows a resolved ENS name", () => {
    const checker = readFileSync(new URL("./AddressChecker.tsx", import.meta.url), "utf8");
    expect(checker).toContain("ensArrowForDir(dirFor(locale))");
    expect(checker).toContain("result-address");
    expect(checker).not.toContain('`${ensName} → `');
  });
});
