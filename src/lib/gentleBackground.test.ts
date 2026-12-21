import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const preview = readFileSync(new URL("../components/BgPreview.tsx", import.meta.url), "utf8");
const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");

describe("gentle moving background", () => {
  it("drifts soft blue mist with transform and opacity only", () => {
    expect(css).toContain("@keyframes gentle-drift-a");
    expect(css).toContain("@keyframes gentle-drift-b");
    expect(css).toContain("animation: gentle-drift-a 36s ease-in-out infinite");
    expect(css).toContain("animation: gentle-drift-b 44s ease-in-out infinite");
    expect(css).toContain("translate3d(");
    expect(css).toContain("body::before");
    expect(css).toContain("body::after");
    expect(css).toContain("pointer-events: none");
    expect(css).toContain("overflow-x: clip");
    const drift = css.slice(css.indexOf("@keyframes gentle-drift-a"), css.indexOf("@keyframes gentle-drift-b"));
    expect(drift).toContain("opacity:");
    expect(drift).not.toContain("background");
    expect(drift).not.toContain("left:");
    expect(drift).not.toContain("top:");
  });

  it("includes water, cosmos, and nature scenes with composited motion", () => {
    expect(preview).toContain("bg-scene-water");
    expect(preview).toContain("bg-scene-cosmos");
    expect(preview).toContain("bg-scene-nature");
    expect(preview).toContain("bg-cosmos-moon");
    expect(preview).toContain("<svg");
    expect(preview).not.toContain(".png");
    expect(preview).not.toContain(".mp4");
    expect(css).toContain('html[data-bg="water"]');
    expect(css).toContain('html[data-bg="cosmos"]');
    expect(css).toContain('html[data-bg="nature"]');
    expect(css).toContain("@keyframes bg-water-wave-a");
    expect(css).toContain("@keyframes bg-star-drift");
    expect(css).toContain("@keyframes bg-nature-hills");
    expect(preview).toContain('label: "Mist"');
    expect(preview).toContain('label: "Water"');
    expect(preview).toContain('label: "Cosmos"');
    expect(preview).toContain('label: "Nature"');
    const wave = css.slice(css.indexOf("@keyframes bg-water-wave-a"), css.indexOf("@keyframes bg-water-wave-b"));
    expect(wave).toContain("translate3d(");
    expect(wave).not.toContain("background");
    expect(css).toContain('html[data-bg="cosmos"] body');
    expect(css).toContain("#f4f7ff");
  });

  it("stops the drift for reduced motion, forced colors, and print", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain("body::before");
    expect(reduced).toContain(".bg-stage");
    expect(reduced).toContain("animation: none");
    const forced = css.slice(css.indexOf("@media (forced-colors: active)"));
    expect(forced).toContain("animation: none");
    expect(forced).toContain("background: none");
    expect(forced).toContain(".bg-stage");
    const printStart = css.indexOf("@media print");
    const printed = css.slice(printStart, css.indexOf("@media", printStart + 1));
    expect(printed).toContain("body::before");
    expect(printed).toContain(".bg-stage");
    expect(printed).toContain(".bg-switch");
    expect(printed).toContain("animation: none");
    expect(printed).toContain("background: #fff");
  });

  it("keeps the preview switcher off the shared animation loop", () => {
    expect(layout).toContain('import "./globals.css"');
    expect(layout).toContain("bgPreviewBootScript");
    expect(layout).toContain("<BgPreview />");
    expect(layout).not.toContain("requestAnimationFrame");
    expect(chrome).not.toContain("gentle-drift");
    expect(chrome).not.toContain("requestAnimationFrame");
    expect(preview).not.toContain("use client");
    expect(preview).not.toContain("requestAnimationFrame");
  });
});
