import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { en } from "../i18n/messages/en";
import { MESSAGES } from "../i18n/messages";
import { homeClientPayload } from "../i18n/slices";
import { arriveEmpty, clearBox, editBox, isShownExample, showExample } from "./checkBox";
import { MIGRATION_EXAMPLE, checkScam } from "./scamCheck";
import { SIGN_EXAMPLES } from "./signExplain";

const EXAMPLES = [
  MIGRATION_EXAMPLE,
  SIGN_EXAMPLES.unlimitedApprove,
  SIGN_EXAMPLES.nftAll,
  SIGN_EXAMPLES.permit,
];

const URGENT_LABEL = /urgent|urgente|紧急|急ぎ|عاجل|तुरंत/i;

describe("check boxes start empty and examples stay labeled", () => {
  it("starts both boxes empty, and Clear drops the text, the result, and the example notice", () => {
    const empty = arriveEmpty<string>();
    expect(empty).toEqual({ text: "", result: null });
    expect(isShownExample(empty.text, EXAMPLES)).toBe(false);

    const shown = showExample(MIGRATION_EXAMPLE, "warnings");
    expect(shown.text).toBe(MIGRATION_EXAMPLE);
    expect(shown.result).toBe("warnings");
    expect(isShownExample(shown.text, EXAMPLES)).toBe(true);

    const edited = editBox(shown, `${MIGRATION_EXAMPLE} `, EXAMPLES);
    expect(edited.text).not.toBe(MIGRATION_EXAMPLE);
    expect(edited.result).toBeNull();
    expect(isShownExample(edited.text, EXAMPLES)).toBe(false);

    const cleared = clearBox<string>();
    expect(cleared).toEqual({ text: "", result: null });
    expect(isShownExample(cleared.text, EXAMPLES)).toBe(false);
  });

  it("keeps the example notice only while the box still holds that sample", () => {
    const shown = showExample(SIGN_EXAMPLES.permit, "explained");
    expect(isShownExample(shown.text, EXAMPLES)).toBe(true);
    const still = editBox(shown, SIGN_EXAMPLES.permit, EXAMPLES);
    expect(still.result).toBe("explained");
    expect(isShownExample(still.text, EXAMPLES)).toBe(true);
    const own = editBox(shown, "0x095ea7b3", EXAMPLES);
    expect(own.result).toBeNull();
    expect(isShownExample(own.text, EXAMPLES)).toBe(false);
  });

  it("labels the migration sample as a fake and still finds the migration trick", () => {
    expect(MIGRATION_EXAMPLE).toMatch(/^Sample fake message:/);
    expect(MIGRATION_EXAMPLE).not.toMatch(/\bURGENT\b/i);
    expect(MIGRATION_EXAMPLE.toLowerCase()).not.toContain("urgent");
    expect(MIGRATION_EXAMPLE.toLowerCase()).not.toMatch(/\bsafe\b/);
    const result = checkScam(MIGRATION_EXAMPLE);
    expect(result.kind).toBe("warnings");
    if (result.kind !== "warnings") return;
    expect(result.findings.map((finding) => finding.code)).toEqual(
      expect.arrayContaining(["quantumMigration", "supportFirst", "verifyWallet", "signClaim"]),
    );
    expect(JSON.stringify(result).toLowerCase()).not.toMatch(/\bsafe\b/);
  });

  it("wires both page boxes to start empty, clear, and hide the example notice", () => {
    const message = readFileSync(new URL("../components/ScamChecker.tsx", import.meta.url), "utf8");
    const sign = readFileSync(new URL("../components/SignChecker.tsx", import.meta.url), "utf8");
    for (const ui of [message, sign]) {
      expect(ui).toContain("arriveEmpty");
      expect(ui).toContain("clearBox");
      expect(ui).toContain('autoComplete="off"');
      expect(ui).toContain("pageshow");
      expect(ui).toContain('field.current.value = ""');
      expect(ui).toContain("exampleNote");
      expect(ui).toContain("clearButton");
      expect(ui).toContain("copy.steps");
      expect(ui).toContain("placeholder={copy.placeholder}");
    }
    expect(message).toContain('name="qss-link-paste"');
    expect(sign).toContain('name="qss-sign-paste"');
    expect(message).not.toContain("URGENT");
  });

  it("gives every locale the arrival steps, the Clear label, and the example notice", () => {
    expect(en.scam.exampleNote).toBe(
      "Example only — not a real alert. Tap Clear to check your own.",
    );
    expect(en.scam.clearButton).toBe("Clear");
    expect(en.scam.exampleMigration).not.toMatch(/urgent/i);
    for (const locale of LOCALES) {
      const scam = MESSAGES[locale].scam;
      expect(scam.steps, locale).toHaveLength(3);
      expect(scam.sign.steps, locale).toHaveLength(3);
      expect(scam.clearButton.length, locale).toBeGreaterThan(1);
      expect(scam.exampleNote.length, locale).toBeGreaterThan(12);
      expect(scam.placeholder.length, locale).toBeGreaterThan(20);
      expect(scam.sign.placeholder.length, locale).toBeGreaterThan(20);
      expect(scam.steps.join(" "), locale).toContain(scam.button);
      expect(scam.sign.steps.join(" "), locale).toContain(scam.sign.button);
      expect(scam.exampleNote, locale).toContain(scam.clearButton);
      expect(scam.exampleMigration, locale).not.toMatch(URGENT_LABEL);
      if (locale === "en") continue;
      expect(scam.clearButton, locale).not.toBe(en.scam.clearButton);
      expect(scam.exampleNote, locale).not.toBe(en.scam.exampleNote);
      expect(scam.steps[0], locale).not.toBe(en.scam.steps[0]);
      expect(scam.sign.steps[0], locale).not.toBe(en.scam.sign.steps[0]);
      expect(scam.placeholder, locale).not.toBe(en.scam.placeholder);
      expect(scam.sign.placeholder, locale).not.toBe(en.scam.sign.placeholder);
      expect(scam.exampleMigration, locale).not.toBe(en.scam.exampleMigration);
    }
    const payload = JSON.stringify(homeClientPayload(en));
    expect(payload).not.toContain(en.scam.exampleNote);
    expect(payload).not.toContain(en.scam.clearButton);
  });
});
