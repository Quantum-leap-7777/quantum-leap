import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

describe("airy bubble layout", () => {
  it("keeps open spacing, frosted frames, and pill controls", () => {
    expect(css).toContain("--bubble-radius: 28px");
    expect(css).toContain("--frost: rgba(255, 255, 255, 0.94)");
    expect(css).toContain("backdrop-filter: blur(16px)");
    expect(css).toContain("border-radius: var(--bubble-radius)");
    expect(css).toContain(".section {\n  margin: 3.25rem 0;\n}");
    expect(css).toContain("letter-spacing: 0.16em");
    expect(css).toContain("text-transform: uppercase");
    expect(css).toContain("--button-radius: 999px");
  });

  it("keeps textareas at 18px and leaves the ocean labels readable", () => {
    expect(css).toContain("--radius: 18px");
    expect(css).toMatch(/textarea\.checker-input\s*\{[^}]*border-radius:\s*var\(--radius\)/);
    expect(css).toContain(".help-jump-label,\n.field-jump-label,\n.field-role-name {\n  color: #f8fbff;\n}");
    expect(css).toContain('url("/video/moonlit-ocean-poster.jpg")');
    expect(css).toContain(".ocean-bg");
  });
});
