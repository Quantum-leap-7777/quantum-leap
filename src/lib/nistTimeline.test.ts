import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { KeepLabels } from "../i18n/keepLabels";
import { LOCALES } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { prepareSpoken } from "./spokenText";

const ROOT = path.resolve(__dirname, "../..");
const TIMELINE = "https://csrc.nist.gov/projects/crypto-transitions/timelines";

const ENGLISH_FAQ =
  "Passkeys use WebAuthn, which usually signs with ES256: ECDSA on the P-256 curve (also called secp256r1). On 30 December 2026, NIST marked P-256 as deprecated and said systems that follow its rules should stop making new P-256 signatures after 31 December 2027 ([NIST timeline](https://csrc.nist.gov/projects/crypto-transitions/timelines)). P-256 is not one of the post-quantum standards (FIPS 203, 204, and 205). Your passkey wallet still works today, and you do not need to do anything right now. Watch for your wallet's own upgrade plans.";

const ENGLISH_SAFETY =
  "A passkey on Ethereum today uses the same family of signatures wallets already use (ECDSA on a P-256 curve, also called secp256r1, via WebAuthn ES256). RIP-7212 adds a precompile for that curve. It is not post-quantum. On 30 December 2026, NIST marked P-256 as deprecated for systems that follow its rules ([NIST timeline](https://csrc.nist.gov/projects/crypto-transitions/timelines)). A passkey wallet still works today.";

function blockText(block: { kind: string; text?: string }): string {
  return block.kind === "p" && block.text ? block.text : "";
}

describe("NIST P-256 timeline wording", () => {
  it("keeps the English FAQ and safety notes on the 30 December 2026 timeline", () => {
    expect(blockText(MESSAGES.en.faq.sections[0].blocks[2])).toBe(ENGLISH_FAQ);
    expect(blockText(MESSAGES.en.safety.sections[2].blocks[1])).toBe(ENGLISH_SAFETY);
    expect(ENGLISH_FAQ).toContain("still works today");
    expect(ENGLISH_FAQ).not.toMatch(/stop working/i);
    expect(ENGLISH_FAQ).not.toContain("FIPS 186-5");
    expect(ENGLISH_SAFETY).not.toContain("FIPS 186-5");
  });

  it("updates the passkey FAQ and safety note in every locale", () => {
    for (const locale of LOCALES) {
      const faq = blockText(MESSAGES[locale].faq.sections[0].blocks[2]);
      const safety = blockText(MESSAGES[locale].safety.sections[2].blocks[1]);
      for (const text of [faq, safety]) {
        expect(text, locale).toContain(TIMELINE);
        expect(text, locale).toContain("P-256");
        expect(text, locale).toContain("2026");
        expect(text, locale).not.toContain("FIPS 186-5");
      }
      expect(faq, locale).toContain("2027");
      expect(faq, locale).toContain("ES256");
      expect(faq, locale).toContain("secp256r1");
      expect(faq, locale).toContain("WebAuthn");
      expect(faq, locale).toContain("FIPS 203");
    }
    expect(blockText(MESSAGES.es.faq.sections[0].blocks[2])).toContain("desaconsejado");
    expect(blockText(MESSAGES.es.faq.sections[0].blocks[2])).toContain("deberían");
    expect(blockText(MESSAGES.es.safety.sections[2].blocks[1])).toContain("desaconsejado");
    expect(blockText(MESSAGES.pt.faq.sections[0].blocks[2])).toContain("desaconselhada");
    expect(blockText(MESSAGES.pt.faq.sections[0].blocks[2])).toContain("deveriam");
    expect(blockText(MESSAGES.pt.safety.sections[2].blocks[1])).toContain("desaconselhada");
    expect(blockText(MESSAGES.hi.faq.sections[0].blocks[2])).toContain("अनुशंसित नहीं");
    expect(blockText(MESSAGES.hi.safety.sections[2].blocks[1])).toContain("अनुशंसित नहीं");
    expect(blockText(MESSAGES.ar.faq.sections[0].blocks[2])).toContain("غير مستحسن");
    expect(blockText(MESSAGES.ar.safety.sections[2].blocks[1])).toContain("غير مستحسن");
    for (const locale of LOCALES) {
      const blob = JSON.stringify(MESSAGES[locale]);
      expect(blob, locale).not.toMatch(/obsoleto|obsoleta|अप्रचलित|مهملاً/);
    }
  });

  it("keeps P-256 together in every locale", () => {
    for (const locale of LOCALES) {
      const html = renderToStaticMarkup(
        createElement(KeepLabels, {
          locale,
          text: blockText(MESSAGES[locale].faq.sections[0].blocks[2]),
        }),
      );
      expect(html, locale).toContain('<bdi dir="ltr" class="keep-label keep-token">P-256</bdi>');
      expect(html, locale).not.toMatch(/P-<\/bdi>\s*256/);
    }
  });

  it("keeps agent notes on the new NIST dates and off the old approval line", () => {
    const full = readFileSync(path.join(ROOT, "public/llms-full.txt"), "utf8");
    const llms = readFileSync(path.join(ROOT, "public/llms.txt"), "utf8");
    expect(full).toContain(TIMELINE);
    expect(full).toContain("30 December 2026");
    expect(full).toContain("31 December 2027");
    expect(full).toContain("31 December 2028");
    expect(full).toContain("31 December 2032");
    expect(full).toContain("Ed25519");
    expect(full).toContain("secp256k1 is not a NIST-approved curve");
    expect(full).toContain("does not mean passkeys or passkey wallets stop working");
    expect(full).not.toMatch(/NIST still lists ECDSA/i);
    expect(llms).toContain("NIST marked P-256 as deprecated");
    expect(llms).toContain("Passkey wallets still work today");
  });

  it("still speaks P-256, ES256, and WebAuthn on the FAQ line", () => {
    const spoken = prepareSpoken(ENGLISH_FAQ, "en");
    expect(spoken).toContain("P 256");
    expect(spoken).toContain("E S 256");
    expect(spoken).toContain("web auth en");
    expect(spoken).toContain("secp 256 r 1");
    expect(spoken).toContain("nist");
  });
});
