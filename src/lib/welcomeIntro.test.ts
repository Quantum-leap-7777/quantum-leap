import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { collectPageReading, type ReadNode } from "./readAloud";
import {
  introBootScript,
  introIsSeen,
  introKeyAction,
  introMove,
  introProgress,
  introShouldOpen,
  introSwipe,
  INTRO_SLIDES,
} from "./welcomeIntro";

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

function el(name: string, attrs: Record<string, string>, ...kids: ReadNode[]): ReadNode {
  return {
    nodeType: 1,
    nodeName: name,
    childNodes: kids,
    getAttribute(attr) {
      return Object.prototype.hasOwnProperty.call(attrs, attr) ? attrs[attr] : null;
    },
  };
}

function text(value: string): ReadNode {
  return { nodeType: 3, nodeName: "#text", nodeValue: value, childNodes: [] };
}

describe("welcome intro", () => {
  it("shows on a first visit and stays closed once the visitor has seen it", () => {
    expect(introShouldOpen(null)).toBe(true);
    expect(introShouldOpen(undefined)).toBe(true);
    expect(introShouldOpen("")).toBe(true);
    expect(introShouldOpen("later")).toBe(true);
    expect(introIsSeen("seen")).toBe(true);
    expect(introShouldOpen("seen")).toBe(false);
  });

  it("moves with arrow keys, including right to left, and ignores a text field", () => {
    expect(introKeyAction("ArrowRight", "ltr", null)).toBe("next");
    expect(introKeyAction("ArrowLeft", "ltr", "A")).toBe("prev");
    expect(introKeyAction("ArrowLeft", "rtl", null)).toBe("next");
    expect(introKeyAction("ArrowRight", "rtl", "BUTTON")).toBe("prev");
    expect(introKeyAction("ArrowRight", "ltr", "INPUT")).toBe("none");
    expect(introKeyAction("ArrowLeft", "rtl", "TEXTAREA")).toBe("none");
    expect(introKeyAction("Enter", "ltr", null)).toBe("none");
    expect(introMove(0, INTRO_SLIDES, "prev")).toBe(0);
    expect(introMove(0, INTRO_SLIDES, "next")).toBe(1);
    expect(introMove(INTRO_SLIDES - 1, INTRO_SLIDES, "next")).toBe(INTRO_SLIDES - 1);
    expect(introMove(3, INTRO_SLIDES, "prev")).toBe(2);
  });

  it("treats a sideways swipe as next or back, and ignores a vertical scroll", () => {
    expect(introSwipe(-80, 10, "ltr")).toBe("next");
    expect(introSwipe(80, 4, "ltr")).toBe("prev");
    expect(introSwipe(80, 6, "rtl")).toBe("next");
    expect(introSwipe(-90, 0, "rtl")).toBe("prev");
    expect(introSwipe(-20, 0, "ltr")).toBe("none");
    expect(introSwipe(-80, 90, "ltr")).toBe("none");
  });

  it("keeps slide text and the controls at WCAG AA", () => {
    const vars = cssVariables();
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(contrast(vars.ink, vars.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars.muted, vars.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars["accent-ink"], vars.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars["on-accent"], vars.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(vars.accent, vars.bg)).toBeGreaterThanOrEqual(3);
    expect(css).toContain("color: var(--muted)");
    expect(css).toContain("color: var(--accent-ink)");
    expect(css).toContain("background: var(--accent)");
    const welcome = css.slice(css.indexOf("html.intro-open .site-header"));
    expect(welcome).toContain(".page-body");
    expect(welcome).not.toContain(".safety-banner");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain(".welcome-slide");
    expect(css).toContain("min-height: 48px");
    expect(css).toContain("min-height: 56px");
  });

  it("stores the choice on this device and does not phone home", () => {
    const script = introBootScript();
    expect(script).toContain("qss-intro");
    expect(script).toContain("intro-open");
    expect(script).toContain("intro-seen");
    expect(script).not.toMatch(/fetch\(|cookie|sendBeacon|gtag/i);
    const source = readFileSync(new URL("../components/WelcomeIntro.tsx", import.meta.url), "utf8");
    expect(source).not.toContain("setInterval");
    expect(source).not.toContain("autoplay");
    expect(source).not.toContain("welcome-dots");
    expect(source).not.toContain("/brand/toad.svg");
    const art = readFileSync(new URL("../components/WelcomeArt.tsx", import.meta.url), "utf8");
    expect(art).not.toContain("<text");
  });

  it("gives every locale five plain slides and a start button", () => {
    for (const locale of LOCALES) {
      const intro = MESSAGES[locale].intro;
      expect(intro.slides).toHaveLength(INTRO_SLIDES);
      expect(intro.progress).toContain("{current}");
      expect(intro.progress).toContain("{total}");
      expect(introProgress(intro.progress, 2, 5)).not.toContain("{");
      expect(intro.start.length).toBeGreaterThan(1);
      expect(intro.skip.length).toBeGreaterThan(1);
      for (const slide of intro.slides) {
        expect(slide.title.length).toBeGreaterThan(1);
        expect(slide.body.length).toBeGreaterThanOrEqual(2);
        expect(slide.body.length).toBeLessThanOrEqual(3);
      }
    }
    const english = MESSAGES.en.intro.slides.map((slide) => slide.body.join(" ")).join(" ");
    expect(english).toContain("2009");
    expect(english).toContain("NIST");
    expect(english).toContain("2024");
    expect(english).toContain("Exposed does not mean broken");
    expect(english).not.toMatch(/\$|price|invest|guaranteed/i);
  });

  it("reads the current slide and skips the hidden ones", () => {
    const page = el(
      "main",
      {},
      el("h1", {}, text("What is crypto?")),
      el("p", {}, text("Bitcoin started in 2009.")),
      el(
        "article",
        { hidden: "", "aria-hidden": "true" },
        el("h1", {}, text("Ethereum and other coins")),
      ),
      el("div", { hidden: "" }, el("h1", {}, text("Quick check"))),
    );
    const spoken = collectPageReading(
      el("p", {}, text("We never hold your funds.")),
      page,
      { addressPhrase: "your address", curiousLead: "For the curious:" },
    )
      .map((segment) => segment.text)
      .join("\n");
    expect(spoken).toContain("What is crypto?");
    expect(spoken).toContain("2009");
    expect(spoken).toContain("We never hold your funds.");
    expect(spoken).not.toContain("Ethereum");
    expect(spoken).not.toContain("Quick check");
  });
});
