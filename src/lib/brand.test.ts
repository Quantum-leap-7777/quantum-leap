import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("toad mark", () => {
  const logo = readFileSync(new URL("../../public/brand/toad.svg", import.meta.url), "utf8");

  it("is a small svg in the toad's own colors", () => {
    expect(logo.length).toBeLessThan(12_000);
    expect(logo).toContain('fill="#78c0f0"');
    expect(logo).toContain('fill="#ffffff"');
    expect(logo).toContain('stroke="#12142c"');
    expect(logo).not.toMatch(/<text[\s>]/);
  });

  it("is the favicon", () => {
    const icon = readFileSync(new URL("../app/icon.svg", import.meta.url), "utf8");
    expect(icon).toBe(logo);
  });

  it("sits in the header beside the name, without its own label", () => {
    const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
    expect(header).toContain('src="/brand/toad.svg"');
    expect(header).toContain('alt=""');
    expect(header).toContain("{messages.brand.name}");
  });

  it("keeps the original artwork in the repo", () => {
    const original = readFileSync(new URL("../../public/brand/toad-original.jpg", import.meta.url));
    expect(original.subarray(0, 3).toString("hex")).toBe("ffd8ff");
  });
});
