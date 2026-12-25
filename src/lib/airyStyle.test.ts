import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

describe("airy bubble layout", () => {
  it("keeps open spacing, frosted frames, and pill controls", () => {
    expect(css).toContain("--bubble-radius: 28px");
    expect(css).toContain("--frost: rgba(255, 255, 255, 0.52)");
    expect(css).toContain("--frost-blue: rgba(232, 243, 251, 0.48)");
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
    expect(css).toContain(".help-jump-label,\n.field-jump-label,\n.field-role-name {\n  color: #12142c;\n}");
    expect(css).toContain('url("/__cursor/assets/video/pond-poster.jpg")');
    expect(css).toContain(".pond-bg");
  });

  it("puts writing that sat on the pond into frosted reading panels", () => {
    expect(css).toContain("/* Airy reading panels.");
    expect(css).toContain(".airy-panel,");
    expect(css).toContain(".welcome-slide,");
    expect(css).toContain(".help-jumps,");
    expect(css).toContain("background: var(--frost);");
    expect(css).toContain(".nav-more-panel,\n.phone-menu-panel,\n.lang-menu {\n  background: #ffffff;");
  });

  it("keeps nested boxes and the footer airy, and leaves the header solid enough to read", () => {
    expect(css).toContain("--frost-inner: rgba(255, 255, 255, 0.45)");
    expect(css).toContain("--frost-inner-line: rgba(255, 255, 255, 0.72)");
    expect(css).toContain(".help-jumps a,");
    expect(css).toContain(".qa-promises li,");
    expect(css).toContain(".qa-helper-list li,");
    expect(css).toContain("background: var(--frost-inner);");
    expect(css).toContain(".site-footer {\n  background: rgba(255, 255, 255, 0.52);");
    expect(css).toContain("border-top: 1px solid rgba(255, 255, 255, 0.78);");
    expect(css).toContain(".site-header,\n.translation-notice {\n  background: rgba(255, 255, 255, 0.9);");
    expect(css).toContain(".nav-more-panel,\n.phone-menu-panel,\n.lang-menu {\n  background: #ffffff;");
  });
});
