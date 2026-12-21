import { describe, expect, it } from "vitest";
import { bgPreviewBootScript, resolveBgScene } from "./bgPreview";

describe("background preview choice", () => {
  it("prefers a known query scene, then the saved tap, then mist", () => {
    expect(resolveBgScene("water", "cosmos")).toBe("water");
    expect(resolveBgScene("nope", "nature")).toBe("nature");
    expect(resolveBgScene(null, null)).toBe("mist");
    expect(resolveBgScene("cosmos", "water")).toBe("cosmos");
  });

  it("boots from the query or localStorage and does not animate in JavaScript", () => {
    const script = bgPreviewBootScript();
    expect(script).toContain('get("bg")');
    expect(script).toContain("qss-bg");
    expect(script).toContain("data-bg");
    expect(script).toContain("data-bg-pick");
    expect(script).not.toContain("requestAnimationFrame");
    expect(script).not.toMatch(/fetch\(|cookie|sendBeacon/i);
  });
});
