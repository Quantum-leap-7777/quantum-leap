import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function channel(hex: string, index: number): number {
  const value = Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function cssVariables(): Record<string, string> {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
  const vars: Record<string, string> = {};
  for (const match of root.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    vars[match[1]] = match[2].toLowerCase();
  }
  return vars;
}

describe("toad palette contrast", () => {
  const vars = cssVariables();

  const pairs: [string, string, string][] = [
    ["ink", "bg", "body text"],
    ["ink", "surface", "name on the header"],
    ["ink", "card", "text in a field"],
    ["muted", "bg", "secondary text"],
    ["muted", "surface", "nav text"],
    ["muted", "card", "quiet text on a card"],
    ["on-accent", "accent", "button label"],
    ["on-accent", "accent-ink", "button label on hover"],
    ["accent-ink", "bg", "link on the page"],
    ["accent-ink", "surface", "link on a white surface"],
    ["accent-ink", "accent-soft", "current nav and the early-version tag"],
    ["banner-ink", "banner-bg", "safety banner"],
    ["verdict-safe-ink", "verdict-safe-bg", "safe result"],
    ["verdict-neutral-ink", "verdict-neutral-bg", "exposed result"],
    ["err-ink", "err-bg", "error result"],
  ];

  it.each(pairs)("%s on %s (%s) clears WCAG AA", (ink, surface) => {
    expect(contrast(vars[ink], vars[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the focus ring visible on white", () => {
    expect(contrast(vars.focus, vars.surface)).toBeGreaterThanOrEqual(3);
  });

  it("does not use the toad's light sky blue for text or buttons", () => {
    for (const name of ["ink", "muted", "accent", "accent-ink", "banner-ink", "verdict-safe-ink", "verdict-neutral-ink"]) {
      expect(luminance(vars[name])).toBeLessThan(0.2);
    }
  });
});
