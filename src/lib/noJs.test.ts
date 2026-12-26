import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, localeBootScript, pathForLocale } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { WALKTHROUGH_STEPS } from "./walkthrough";

const CHECKER_NOSCRIPT =
  "This check needs JavaScript turned on. It only sends the public address. Nothing else is sent, and nothing is saved. The safety guide, the help page, and the scam tips all work without it.";

const SCAM_NOSCRIPT =
  "This check needs JavaScript turned on. It reads the link or the signing request on this device only. Nothing is sent. The tips below work without JavaScript, and so do the safety guide and the help page.";

const SIGN_NOSCRIPT =
  "Reading a signing request needs JavaScript. It stays on this device. Nothing is sent. The list below still explains signing requests that can empty a wallet. If you cannot read what a signature does, do not sign it.";

const VERIFY_NOSCRIPT =
  "Checking a signature needs JavaScript turned on. The check stays on this device. Nothing is sent. The guide below still explains how to tell whether a person or charity is real, and it works without JavaScript.";

const GUARDRAILS_NOSCRIPT =
  "The practice simulator needs JavaScript turned on. It stays on this device. Nothing is sent. The guide and the blueprint below still explain the limits, and they work without JavaScript.";

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

describe("pages that work without JavaScript", () => {
  it("puts a real language link for every locale in the static menu", () => {
    const picker = source("../components/LanguagePicker.tsx");
    const header = source("../components/SiteHeader.tsx");
    expect(picker).not.toContain("useSearchParams");
    expect(picker).not.toContain("Suspense");
    expect(picker).toContain("<details");
    expect(picker).toContain("<summary");
    expect(picker).toContain("<a");
    expect(picker).toContain("pathForLocale");
    expect(picker).toContain("LOCALES.map");
    expect(picker).not.toMatch(/\{open \?/);
    expect(header).toContain("<LanguagePicker />");
    expect(header).not.toContain("fallback={null}");
    for (const code of LOCALES) {
      const href = pathForLocale("/", code);
      expect(href === "/" || href === `/${code}/`, code).toBe(true);
    }
    for (const code of LOCALES) {
      const href = pathForLocale("/_not-found/", code);
      expect(href === "/" || href === `/${code}/`, code).toBe(true);
      expect(href).not.toContain("_not-found");
    }
  });

  it("renders every walkthrough step in the HTML and shows one step after JavaScript", () => {
    const walk = source("../components/Walkthrough.tsx");
    const css = source("../app/globals.css");
    const steps = walk.slice(walk.indexOf("WALKTHROUGH_STEPS.map((item, index)"));
    expect(steps.match(/className=\{currentStep \? "walk-step is-current" : "walk-step"\}/g)).toHaveLength(1);
    expect(walk).toContain("copy.steps[index].title");
    expect(walk).toContain("copy.steps[index]");
    expect(walk).not.toContain("const current = WALKTHROUGH_STEPS[step - 1]");
    expect(css).toContain("html.js .walkthrough:not(.is-ready) .walk-step:not(.is-current)");
    expect(css).toContain("html:not(.js) .walk-progress");
    expect(localeBootScript()).toContain('classList.add("js")');
    expect(WALKTHROUGH_STEPS).toHaveLength(7);
  });

  it("keeps every intro slide in the HTML, and hides the extras only after the boot script", () => {
    const intro = source("../components/WelcomeIntro.tsx");
    const css = source("../app/globals.css");
    expect(intro).toContain("slides.map");
    expect(intro).toContain("hidden={inactive ? true : undefined}");
    expect(intro).toContain("const inactive = ready && open && slideIndex !== index");
    const hide = css.slice(css.indexOf("html.intro-open .welcome-intro:not(.is-ready) .welcome-slide"));
    expect(hide.startsWith("html.intro-open .welcome-intro:not(.is-ready) .welcome-slide")).toBe(true);
    for (const slide of MESSAGES.en.intro.slides) {
      expect(slide.title.length).toBeGreaterThan(1);
      expect(slide.body.join(" ").length).toBeGreaterThan(20);
    }
    expect(MESSAGES.en.intro.slides).toHaveLength(5);
  });

  it("explains the two checks in plain words, in every language", () => {
    expect(MESSAGES.en.checker.noscript).toBe(CHECKER_NOSCRIPT);
    expect(MESSAGES.en.scam.noscript).toBe(SCAM_NOSCRIPT);
    expect(MESSAGES.en.scam.sign.noscript).toBe(SIGN_NOSCRIPT);
    expect(MESSAGES.en.verify.noscript).toBe(VERIFY_NOSCRIPT);
    expect(MESSAGES.en.guardrails.noscript).toBe(GUARDRAILS_NOSCRIPT);
    expect(MESSAGES.en.checker.noscript.toLowerCase()).not.toMatch(/\bverified\b|\bguarantee/);
    expect(MESSAGES.en.scam.noscript.toLowerCase()).not.toMatch(/\bsafe\b|\bverified\b/);
    expect(MESSAGES.en.scam.sign.noscript.toLowerCase()).not.toMatch(/\bsafe\b|\bverified\b/);
    expect(MESSAGES.en.verify.noscript.toLowerCase()).not.toMatch(/\bsafe\b|\bverified\b/);
    expect(MESSAGES.en.guardrails.noscript.toLowerCase()).not.toMatch(/\bsafe\b|\bverified\b/);
    const checker = source("../components/AddressChecker.tsx");
    const scam = source("../views/ScamPage.tsx");
    const verify = source("../views/VerifyPage.tsx");
    const guardrails = source("../views/GuardrailsPage.tsx");
    expect(checker).toContain("<noscript>");
    expect(checker).toContain("{copy.noscript}");
    expect(scam).toContain("<noscript>");
    expect(scam).toContain("{scam.noscript}");
    expect(scam).toContain("{scam.sign.noscript}");
    expect(scam).toContain("scam.sign.static");
    expect(verify).toContain("<noscript>");
    expect(verify).toContain("{copy.noscript}");
    expect(verify).toContain("copy.guide");
    expect(verify).toContain("copy.checklist");
    expect(guardrails).toContain("<noscript>");
    expect(guardrails).toContain("{copy.noscript}");
    expect(guardrails).toContain("copy.guide");
    expect(guardrails).toContain("copy.blueprint");
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const messages = MESSAGES[locale];
      expect(messages.checker.noscript, locale).not.toBe(CHECKER_NOSCRIPT);
      expect(messages.scam.noscript, locale).not.toBe(SCAM_NOSCRIPT);
      expect(messages.scam.sign.noscript, locale).not.toBe(SIGN_NOSCRIPT);
      expect(messages.verify.noscript, locale).not.toBe(VERIFY_NOSCRIPT);
      expect(messages.guardrails.noscript, locale).not.toBe(GUARDRAILS_NOSCRIPT);
      const marker = locale === "ar" ? "جافاسكريبت" : "JavaScript";
      expect(messages.checker.noscript, locale).toContain(marker);
      expect(messages.scam.noscript, locale).toContain(marker);
      expect(messages.scam.sign.noscript, locale).toContain(marker);
      expect(messages.verify.noscript, locale).toContain(marker);
      expect(messages.guardrails.noscript, locale).toContain(marker);
      expect(messages.checker.noscript.length, locale).toBeGreaterThan(40);
      expect(messages.scam.noscript.length, locale).toBeGreaterThan(40);
      expect(messages.scam.sign.noscript.length, locale).toBeGreaterThan(40);
      expect(messages.verify.noscript.length, locale).toBeGreaterThan(40);
      expect(messages.guardrails.noscript.length, locale).toBeGreaterThan(40);
      const header = source(`../i18n/messages/${locale}.ts`);
      expect(header, locale).toContain("MACHINE-DRAFTED TRANSLATION");
      expect(header, locale).toContain("Needs review by a native speaker");
    }
  });
});
