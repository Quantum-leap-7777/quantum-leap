import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const pond = readFileSync(new URL("../components/PondBackground.tsx", import.meta.url), "utf8");

describe("pond valley background", () => {
  it("plays one fixed, muted, looping video with a poster", () => {
    expect(pond).toContain('poster="/__cursor/assets/video/pond-poster.jpg"');
    expect(pond).toContain('src="/__cursor/assets/video/pond-loop-bg.mp4"');
    expect(pond).toContain("autoPlay");
    expect(pond).toContain("muted");
    expect(pond).toContain("loop");
    expect(pond).toContain("playsInline");
    expect(pond).toContain('preload="metadata"');
    expect(pond).toContain('aria-hidden="true"');
    expect(pond).toContain("tabIndex={-1}");
    expect(pond).not.toContain("bg-switch");
    expect(pond).not.toContain("requestAnimationFrame");
    expect(css).toContain(".pond-bg");
    expect(css).toContain("position: fixed");
    expect(css).toContain("pointer-events: none");
    expect(css).toContain("object-fit: cover");
    expect(css).toContain("background: #d5e6f3");
    expect(css).toContain("color: #12142c");
    expect(css).toContain("filter: blur(3px) saturate(0.82)");
    expect(css).toContain(".help-jump-label,\n.field-jump-label,\n.field-role-name {\n  color: #12142c;\n}");
    expect(css).toContain(".callout {\n  border-radius: var(--radius);\n  padding: 1rem 1.25rem;\n  margin: 1.25rem 0;\n  border: 1px solid var(--line);\n  background: var(--surface);");
    expect(layout).toContain("<PondBackground />");
    expect(layout).not.toContain("bgPreviewBootScript");
    expect(layout).not.toContain("BgPreview");
    expect(layout).not.toContain("OceanBackground");
  });

  it("uses the still poster for reduced motion and hides the scene for print and forced colors", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain(".pond-bg video");
    expect(reduced).toContain("display: none");
    expect(reduced).toContain('url("/__cursor/assets/video/pond-poster.jpg")');
    const baseBg = css.indexOf(".pond-bg {\n  position: fixed");
    const posterRule = css.lastIndexOf('url("/__cursor/assets/video/pond-poster.jpg")');
    expect(posterRule).toBeGreaterThan(baseBg);
    const forced = css.slice(css.indexOf("@media (forced-colors: active)"));
    expect(forced).toContain(".pond-bg");
    expect(forced).toContain("display: none");
    const printStart = css.indexOf("@media print");
    const printed = css.slice(printStart, css.indexOf("@media", printStart + 1));
    expect(printed).toContain(".pond-bg");
    expect(printed).toContain("display: none");
    expect(printed).toContain("background: #fff");
    expect(printed).toContain("color: #12142c");
  });
});
