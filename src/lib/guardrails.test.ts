import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { getMessages } from "../i18n/messages";
import {
  EXAMPLE_HELPER,
  EXAMPLE_LIMITS,
  EXAMPLE_SHOP,
  EXAMPLE_UNKNOWN,
  emptyGuardrailFields,
  exampleGuardrailFields,
  judgeGuardrails,
  type GuardrailFields,
} from "./guardrails";

const FAKE_SEED =
  "correct horse battery staple moon river piano cactus waffle igloo muffin planet";
const PRIVATE_KEY = `0x${"ab".repeat(32)}`;

function ready(overrides: Partial<GuardrailFields> = {}): GuardrailFields {
  return {
    ...exampleGuardrailFields(),
    delayMinutes: "0",
    amount: "8",
    recipient: EXAMPLE_SHOP,
    ...overrides,
  };
}

function englishOutput(): string {
  const copy = getMessages("en").guardrails;
  return JSON.stringify(copy);
}

describe("AI spending guardrails practice", () => {
  it("allows a small payment to an example address when every limit is met", () => {
    expect(judgeGuardrails(ready())).toEqual({ kind: "allowed" });
    expect(judgeGuardrails(ready({ recipient: EXAMPLE_HELPER, amount: "20" }))).toEqual({
      kind: "allowed",
    });
  });

  it("stops every practice request when the off switch is on", () => {
    expect(judgeGuardrails(ready({ off: true }))).toEqual({ kind: "stopped", reason: "off" });
    expect(
      judgeGuardrails(
        ready({
          off: true,
          amount: "25",
          recipient: EXAMPLE_UNKNOWN,
          delayMinutes: "30",
        }),
      ),
    ).toEqual({ kind: "stopped", reason: "off" });
  });

  it("holds an amount above the person-approval limit", () => {
    expect(judgeGuardrails(ready({ amount: "25" }))).toEqual({ kind: "held" });
    expect(judgeGuardrails(ready({ amount: "20.01" }))).toEqual({ kind: "held" });
  });

  it("stops a recipient that is not on the allowed list", () => {
    expect(judgeGuardrails(ready({ recipient: EXAMPLE_UNKNOWN }))).toEqual({
      kind: "stopped",
      reason: "recipient",
    });
  });

  it("delays a payment when a waiting period is set", () => {
    expect(judgeGuardrails(ready({ delayMinutes: "30" }))).toEqual({
      kind: "delayed",
      minutes: 30,
    });
  });

  it("stops a payment that would pass the daily cap", () => {
    expect(judgeGuardrails(ready({ amount: "45" }))).toEqual({
      kind: "stopped",
      reason: "daily",
    });
    expect(judgeGuardrails(ready({ spentToday: "50", amount: "1", approveAbove: "20" }))).toEqual({
      kind: "stopped",
      reason: "daily",
    });
  });

  it("checks the daily cap before holding a large amount for a person", () => {
    expect(judgeGuardrails(ready({ amount: "45", delayMinutes: "30" }))).toEqual({
      kind: "stopped",
      reason: "daily",
    });
  });

  it("refuses a pasted seed phrase or private key before any other check", () => {
    expect(judgeGuardrails(ready({ recipient: FAKE_SEED }))).toEqual({ kind: "secret" });
    expect(judgeGuardrails(ready({ amount: PRIVATE_KEY }))).toEqual({ kind: "secret" });
    expect(judgeGuardrails(ready({ allowedText: PRIVATE_KEY.slice(2), off: true }))).toEqual({
      kind: "secret",
    });
    expect(judgeGuardrails({ ...emptyGuardrailFields(), dailyCap: FAKE_SEED })).toEqual({
      kind: "secret",
    });
  });

  it("asks for the practice numbers when a field is still empty", () => {
    expect(judgeGuardrails(emptyGuardrailFields())).toEqual({ kind: "empty" });
    expect(judgeGuardrails(ready({ amount: "" }))).toEqual({ kind: "empty" });
  });

  it("never calls a practice result safe", () => {
    const blob = englishOutput().toLowerCase();
    expect(blob).not.toMatch(/\bsafe\b/);
    expect(blob).not.toMatch(/\bverified\b/);
    expect(blob).toContain("practice");
    expect(blob).toContain("does not control a real wallet");
    const outcomes = [
      judgeGuardrails(ready()),
      judgeGuardrails(ready({ off: true })),
      judgeGuardrails(ready({ amount: "25" })),
      judgeGuardrails(ready({ recipient: EXAMPLE_UNKNOWN })),
      judgeGuardrails(ready({ delayMinutes: "15" })),
      judgeGuardrails(ready({ amount: "45" })),
      judgeGuardrails(ready({ recipient: FAKE_SEED })),
    ];
    expect(JSON.stringify(outcomes).toLowerCase()).not.toMatch(/\bsafe\b/);
    expect(EXAMPLE_LIMITS.dailyCap).toBe("50");
  });

  it("keeps the guide on the page and loads the simulator only here", () => {
    const page = readFileSync(new URL("../views/GuardrailsPage.tsx", import.meta.url), "utf8");
    const simulator = readFileSync(
      new URL("../components/GuardrailsSimulator.tsx", import.meta.url),
      "utf8",
    );
    const home = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
    expect(page.startsWith('"use client"')).toBe(false);
    expect(page).toContain("copy.guide");
    expect(page).toContain("copy.blueprint");
    expect(page).toContain("<noscript>");
    expect(page).toContain("GuardrailsSimulator");
    expect(simulator.startsWith('"use client"')).toBe(true);
    expect(simulator).toContain('autoComplete="off"');
    expect(simulator).toContain("clearButton");
    expect(simulator).toContain("looksLikeSecret");
    expect(home).not.toContain("GuardrailsSimulator");
    expect(chrome).not.toContain("GuardrailsSimulator");
    expect(page).toContain("copy.practiceTitle");
    expect(page).toContain("copy.steps");
    const copy = getMessages("en").guardrails;
    expect(copy.title).toBe("AI spending limits.");
    expect(copy.dailyLabel).toBe("Daily spending cap.");
    expect(copy.blueprintTitle).toBe("Open-source blueprint.");
    expect(copy.lead).toContain("does not control a real wallet");
  });

  it("translates the practice page and keeps the recovery-word warning", () => {
    for (const locale of LOCALES) {
      const copy = getMessages(locale).guardrails;
      expect(copy.title.length, locale).toBeGreaterThan(3);
      expect(copy.steps, locale).toHaveLength(3);
      expect(copy.guide.length, locale).toBeGreaterThan(4);
      expect(copy.blueprint.length, locale).toBeGreaterThan(2);
      expect(copy.noscript, locale).toContain(locale === "ar" ? "جافاسكريبت" : "JavaScript");
      expect(copy.secretBody, locale).toContain("**");
      if (locale === "en") continue;
      expect(copy.title, locale).not.toBe(getMessages("en").guardrails.title);
      expect(getMessages(locale).nav.guardrails, locale).not.toBe("AI spending limits");
    }
  });
});
