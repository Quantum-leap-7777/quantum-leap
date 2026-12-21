import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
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

  it("stops the drift for reduced motion, forced colors, and print", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain("body::before");
    expect(reduced).toContain("animation: none");
    const forced = css.slice(css.indexOf("@media (forced-colors: active)"));
    expect(forced).toContain("animation: none");
    expect(forced).toContain("background: none");
    const printStart = css.indexOf("@media print");
    const printed = css.slice(printStart, css.indexOf("@media", printStart + 1));
    expect(printed).toContain("body::before");
    expect(printed).toContain("animation: none");
    expect(printed).toContain("background: #fff");
  });

  it("adds no JavaScript for the backdrop", () => {
    expect(layout).toContain('import "./globals.css"');
    expect(layout).not.toContain("gentle-drift");
    expect(chrome).not.toContain("gentle-drift");
    expect(chrome).not.toContain("requestAnimationFrame");
  });
});
