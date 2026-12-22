import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const ocean = readFileSync(new URL("../components/OceanBackground.tsx", import.meta.url), "utf8");

describe("moonlit ocean background", () => {
  it("plays one fixed, muted, looping video with a poster", () => {
    expect(ocean).toContain('poster="/video/moonlit-ocean-poster.jpg"');
    expect(ocean).toContain('src="/video/moonlit-ocean-bg.mp4"');
    expect(ocean).toContain("autoPlay");
    expect(ocean).toContain("muted");
    expect(ocean).toContain("loop");
    expect(ocean).toContain("playsInline");
    expect(ocean).toContain('preload="metadata"');
    expect(ocean).toContain('aria-hidden="true"');
    expect(ocean).toContain("tabIndex={-1}");
    expect(ocean).not.toContain("bg-switch");
    expect(ocean).not.toContain("requestAnimationFrame");
    expect(css).toContain(".ocean-bg");
    expect(css).toContain("position: fixed");
    expect(css).toContain("pointer-events: none");
    expect(css).toContain("object-fit: cover");
    expect(css).toContain("background: #071226");
    expect(css).toContain("color: #f8fbff");
    expect(css).toContain("color: #e2ecff");
    expect(css).toContain("color: #bae6fd");
    expect(css).toContain(".help-jump-label,\n.field-jump-label,\n.field-role-name {\n  color: #f8fbff;\n}");
    expect(css).toContain(".callout {\n  border-radius: var(--radius);\n  padding: 1rem 1.25rem;\n  margin: 1.25rem 0;\n  border: 1px solid var(--line);\n  background: var(--surface);");
    expect(layout).toContain("<OceanBackground />");
    expect(layout).not.toContain("bgPreviewBootScript");
    expect(layout).not.toContain("BgPreview");
  });

  it("uses the still poster for reduced motion and hides the scene for print and forced colors", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain(".ocean-bg video");
    expect(reduced).toContain("display: none");
    expect(reduced).toContain('url("/video/moonlit-ocean-poster.jpg")');
    const baseBg = css.indexOf(".ocean-bg {\n  position: fixed");
    const posterRule = css.lastIndexOf('url("/video/moonlit-ocean-poster.jpg")');
    expect(posterRule).toBeGreaterThan(baseBg);
    const forced = css.slice(css.indexOf("@media (forced-colors: active)"));
    expect(forced).toContain(".ocean-bg");
    expect(forced).toContain("display: none");
    const printStart = css.indexOf("@media print");
    const printed = css.slice(printStart, css.indexOf("@media", printStart + 1));
    expect(printed).toContain(".ocean-bg");
    expect(printed).toContain("display: none");
    expect(printed).toContain("background: #fff");
    expect(printed).toContain("color: #12142c");
  });
});
