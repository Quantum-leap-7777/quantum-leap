import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { en } from "../i18n/messages/en";
import { MESSAGES } from "../i18n/messages";
import { homeClientPayload } from "../i18n/slices";
import { looksLikeSecret } from "./secrets";
import {
  EDITED_MESSAGE,
  SAMPLE_ADDRESS,
  SAMPLE_MESSAGE,
  SAMPLE_SIGNATURE,
  VERIFY_EXAMPLES,
  anyVerifyText,
  emptyVerifyFields,
  isVerifyExample,
} from "./verifyExamples";
import { looksLikeVerifySecret, verifySignature } from "./verifySignature";

const SEED =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const BARE_KEY = "ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

describe("signature check stays on the device", () => {
  it("starts empty, and Clear drops every field, the result, and the example notice", () => {
    const empty = emptyVerifyFields();
    expect(empty).toEqual({ message: "", signature: "", address: "" });
    expect(anyVerifyText(empty)).toBe(false);
    expect(isVerifyExample(empty)).toBe(false);
    expect(isVerifyExample(VERIFY_EXAMPLES.match)).toBe(true);
    expect(anyVerifyText(VERIFY_EXAMPLES.match)).toBe(true);
    const edited = { ...VERIFY_EXAMPLES.match, message: `${SAMPLE_MESSAGE} ` };
    expect(isVerifyExample(edited)).toBe(false);
  });

  it("matches the sample note to the sample test address, including a lowercase paste", async () => {
    const matched = await verifySignature(VERIFY_EXAMPLES.match);
    expect(matched).toEqual({ kind: "match", address: SAMPLE_ADDRESS });
    const lower = await verifySignature({
      ...VERIFY_EXAMPLES.match,
      address: SAMPLE_ADDRESS.toLowerCase(),
    });
    expect(lower).toEqual({ kind: "match", address: SAMPLE_ADDRESS });
  });

  it("shows a mismatch when one digit in the sample message changes", async () => {
    const result = await verifySignature(VERIFY_EXAMPLES.edited);
    expect(result.kind).toBe("mismatch");
    if (result.kind !== "mismatch") return;
    expect(result.expected).toBe(SAMPLE_ADDRESS);
    expect(result.signed.toLowerCase()).not.toBe(SAMPLE_ADDRESS.toLowerCase());
    expect(EDITED_MESSAGE).not.toBe(SAMPLE_MESSAGE);
  });

  it("names the signing address when no official address is pasted", async () => {
    const result = await verifySignature({
      message: SAMPLE_MESSAGE,
      signature: SAMPLE_SIGNATURE,
      address: "",
    });
    expect(result).toEqual({ kind: "recovered", address: SAMPLE_ADDRESS });
  });

  it("rejects a signature that is not 0x plus 130 hex characters", async () => {
    expect(await verifySignature({ message: SAMPLE_MESSAGE, signature: "0x1234", address: "" })).toEqual({
      kind: "invalid",
    });
    expect(
      await verifySignature({
        message: SAMPLE_MESSAGE,
        signature: SAMPLE_SIGNATURE.slice(0, -1),
        address: SAMPLE_ADDRESS,
      }),
    ).toEqual({ kind: "invalid" });
  });

  it("refuses a seed phrase or a private key, and does not treat a signature as a key", async () => {
    expect(looksLikeVerifySecret(SEED)).toBe(true);
    expect(looksLikeVerifySecret(PRIVATE_KEY)).toBe(true);
    expect(looksLikeVerifySecret(BARE_KEY)).toBe(true);
    expect(looksLikeSecret(SAMPLE_SIGNATURE)).toBe(false);
    expect(looksLikeVerifySecret(SAMPLE_SIGNATURE)).toBe(false);
    expect(looksLikeVerifySecret(SAMPLE_ADDRESS)).toBe(false);
    expect(
      await verifySignature({ message: SEED, signature: SAMPLE_SIGNATURE, address: SAMPLE_ADDRESS }),
    ).toEqual({ kind: "secret" });
    expect(
      await verifySignature({ message: SAMPLE_MESSAGE, signature: PRIVATE_KEY, address: "" }),
    ).toEqual({ kind: "secret" });
    expect(
      await verifySignature({ message: SAMPLE_MESSAGE, signature: SAMPLE_SIGNATURE, address: BARE_KEY }),
    ).toEqual({ kind: "secret" });
  });

  it("keeps the private key out of the page and never calls a result safe", async () => {
    const files = [
      "verifyExamples.ts",
      "verifySignature.ts",
      "../components/VerifyChecker.tsx",
      "../views/VerifyPage.tsx",
    ].map((file) => readFileSync(new URL(file, import.meta.url), "utf8"));
    for (const file of files) {
      expect(file).not.toContain(BARE_KEY);
      expect(file).not.toContain("privateKeyToAccount");
      expect(file).not.toMatch(/\bfetch\s*\(/);
      expect(file).not.toContain("localStorage");
    }
    const ui = files[2];
    expect(ui).toContain("emptyVerifyFields");
    expect(ui).toContain('autoComplete="off"');
    expect(ui).toContain("pageshow");
    expect(ui).toContain("clearAll");
    expect(ui).toContain("exampleNote");
    expect(ui).toContain("clearButton");
    const blob = JSON.stringify(en.verify).toLowerCase();
    expect(blob).not.toMatch(/\bsafe\b/);
    expect(blob).not.toMatch(/\bverified\b/);
    expect(en.verify.matchTitle).toBe("Signature matches this address.");
    expect(en.verify.mismatchTitle).toBe("Signature does NOT match.");
    expect(en.verify.recoveredTitle).toBe("Signed by this address.");
    expect(en.verify.exampleNote).toBe("Example only — not a real proof. Tap Clear to check your own.");
    expect(en.verify.secretBody).toContain("seed phrase");
    expect(en.verify.secretBody).toContain("private key");
    const payload = JSON.stringify(homeClientPayload(en));
    expect(payload).not.toContain(en.verify.matchTitle);
    expect(payload).not.toContain(en.verify.guideTitle);
    const home = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    expect(home).not.toContain("verifySignature");
    expect(home).not.toContain("VerifyChecker");
    const matched = await verifySignature(VERIFY_EXAMPLES.match);
    expect(JSON.stringify(matched).toLowerCase()).not.toMatch(/\bsafe\b/);
  });

  it("gives every locale the steps, the guide, and words that differ from English", () => {
    expect(en.nav.verify).toBe("Is this really them?");
    for (const locale of LOCALES) {
      const copy = MESSAGES[locale].verify;
      expect(copy.steps, locale).toHaveLength(3);
      expect(copy.guide, locale).toHaveLength(2);
      expect(copy.checklist, locale).toHaveLength(4);
      expect(copy.steps.join(" "), locale).toContain(copy.button);
      expect(copy.exampleNote, locale).toContain(copy.clearButton);
      expect(copy.guide[0].body.length, locale).toBeGreaterThan(40);
      expect(copy.checklist[3].length, locale).toBeGreaterThan(40);
      if (locale === "en") continue;
      expect(MESSAGES[locale].nav.verify, locale).not.toBe(en.nav.verify);
      expect(copy.title, locale).not.toBe(en.verify.title);
      expect(copy.matchTitle, locale).not.toBe(en.verify.matchTitle);
      expect(copy.exampleNote, locale).not.toBe(en.verify.exampleNote);
      expect(copy.steps[0], locale).not.toBe(en.verify.steps[0]);
      expect(copy.secretBody, locale).toContain("seed phrase");
      expect(copy.secretBody, locale).toContain("private key");
    }
  });
});
