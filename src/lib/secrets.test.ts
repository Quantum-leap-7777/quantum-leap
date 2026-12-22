import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { en } from "../i18n/messages/en";
import { MESSAGES } from "../i18n/messages";
import { LOCALES, type Locale } from "../i18n/locales";
import { pathForLocale } from "../i18n/locales";
import { SAMPLE_CHECKS } from "./samples";
import { checkScam, looksLikeSecret as scamLooksLikeSecret } from "./scamCheck";
import { planCheck, startCheck, urlWithoutAddressParam } from "./checkPlan";
import { looksLikeSecret } from "./secrets";

const FAKE_SEED =
  "correct horse battery staple moon river piano cactus waffle igloo muffin planet";
const PRIVATE_KEY = `0x${"ab".repeat(32)}`;

function madeUp(count: number): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz";
  return Array.from({ length: count }, (_, index) => {
    const first = alphabet[index % alphabet.length];
    const second = alphabet[(index * 3) % alphabet.length];
    return `${first}${second}q`;
  }).join(" ");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("one secret detector for both checks", () => {
  it("is the same function the link check calls", () => {
    expect(scamLooksLikeSecret).toBe(looksLikeSecret);
    const scam = readFileSync(new URL("./scamCheck.ts", import.meta.url), "utf8");
    const checker = readFileSync(new URL("../components/AddressChecker.tsx", import.meta.url), "utf8");
    expect(scam).toContain('from "./secrets"');
    expect(scam).not.toContain("bip39English");
    expect(checker).toContain('import("@/lib/secrets")');
    expect(checker).not.toContain('from "@/lib/secrets"');
  });

  it("refuses seed lengths and private keys in both tools", () => {
    for (const count of [12, 15, 18, 21, 24]) {
      const phrase = madeUp(count);
      expect(phrase.split(" "), String(count)).toHaveLength(count);
      expect(looksLikeSecret(phrase), phrase).toBe(true);
      expect(checkScam(phrase), phrase).toEqual({ kind: "secret" });
      const bip39 = Array.from({ length: count }, () => "abandon").join(" ");
      expect(looksLikeSecret(bip39), String(count)).toBe(true);
      expect(checkScam(bip39).kind, String(count)).toBe("secret");
    }
    expect(looksLikeSecret(FAKE_SEED)).toBe(true);
    expect(checkScam(FAKE_SEED)).toEqual({ kind: "secret" });
    expect(looksLikeSecret(PRIVATE_KEY)).toBe(true);
    expect(looksLikeSecret(PRIVATE_KEY.slice(2))).toBe(true);
    expect(looksLikeSecret(`0X${"cd".repeat(32)}`)).toBe(true);
    expect(checkScam(PRIVATE_KEY).kind).toBe("secret");
    expect(checkScam(`they wrote:\n${madeUp(15)}\nthanks`).kind).toBe("secret");
  });

  it("still lets a normal address, an ENS name, and an ordinary message through", () => {
    const address = `0x${"ab".repeat(20)}`;
    expect(address.slice(2)).toHaveLength(40);
    expect(looksLikeSecret(address)).toBe(false);
    expect(looksLikeSecret("vitalik.eth")).toBe(false);
    expect(looksLikeSecret("Vitalik.ETH")).toBe(false);
    for (const sample of SAMPLE_CHECKS) {
      expect(looksLikeSecret(sample.value), sample.id).toBe(false);
    }
    expect(looksLikeSecret(madeUp(11))).toBe(false);
    expect(looksLikeSecret(madeUp(13))).toBe(false);
    expect(
      looksLikeSecret("please ignore this weird message and do not click the link now"),
    ).toBe(false);
    expect(planCheck("Vitalik.ETH", looksLikeSecret)).toEqual({
      action: "lookup",
      kind: "ens",
      name: "vitalik.eth",
    });
    expect(planCheck(address, looksLikeSecret).action).toBe("lookup");
    expect(checkScam("https://ethereum.org/")).toEqual({ kind: "clear" });
    expect(checkScam("Send me your seed phrase and I will fix it.").kind).toBe("warnings");
    expect(checkScam("http://example.com/inbox").kind).toBe("warnings");
  });

  it("clears the field and does not fetch when the text is a secret", async () => {
    const fetchMock = vi.fn(async () => new Response("no"));
    vi.stubGlobal("fetch", fetchMock);
    const lookup = vi.fn(async () => {
      await fetch("https://ethereum-rpc.publicnode.com/", { method: "POST", body: "{}" });
      await fetch("https://mainnet.base.org/", { method: "POST", body: "{}" });
      return "looked-up";
    });

    for (const secret of [FAKE_SEED, madeUp(15), PRIVATE_KEY, PRIVATE_KEY.slice(2)]) {
      const outcome = await startCheck(secret, looksLikeSecret, lookup);
      expect(outcome, secret).toEqual({ action: "refuse", field: "" });
    }
    expect(lookup).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();

    const named = await startCheck("my-wallet.base.eth", looksLikeSecret, lookup);
    const keyed = await startCheck(`0x${"ab".repeat(20)}`, looksLikeSecret, lookup);
    expect(named.action).toBe("lookup");
    expect(keyed.action).toBe("lookup");
    expect(lookup).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("drops a secret address parameter and keeps the rest of the link", () => {
    const phrase = madeUp(12);
    const href = `https://quantum-safe-switch.example/ar/?address=${encodeURIComponent(phrase)}&utm=1#check`;
    const next = urlWithoutAddressParam(href);
    expect(next).toBe("/ar/?utm=1#check");
    expect(next).not.toContain("address=");
    expect(decodeURIComponent(next)).not.toContain(phrase.split(" ")[0]);
    expect(planCheck(phrase, looksLikeSecret)).toEqual({ action: "refuse", field: "" });
    expect(pathForLocale("/help/#recovery-words", "ar")).toBe("/ar/help/#recovery-words");
    expect(pathForLocale("/help/#recovery-words", "en")).toBe("/help/#recovery-words");
  });
});

describe("the quick-check warning", () => {
  it("uses the calm English sentence", () => {
    expect(en.checker.secretTitle).toBe("That looks like a seed phrase or a private key.");
    expect(en.checker.secretBody).toBe(
      "**Never paste these anywhere.** This site never needs them. Nothing was sent, and the box has been cleared.",
    );
    expect(en.checker.secretLink).toBe("What to do if you shared your recovery words.");
    expect(en.checker.secretBody.toLowerCase()).not.toMatch(/\bsafe\b/);
    expect(en.checker.secretBody.toLowerCase()).not.toMatch(/\bverified\b/);
  });

  it("uses each locale's glossary words and keeps the native-review flag", () => {
    const recovery: Record<Exclude<Locale, "en">, string> = {
      es: "frase de recuperación",
      zh: "助记词",
      hi: "सीड फ्रेज़",
      ar: "عبارة الاسترداد",
      pt: "frase de recuperação",
      fr: "phrase secrète de récupération",
      ja: "シードフレーズ",
    };
    const privateKey: Record<Exclude<Locale, "en">, string> = {
      es: "clave privada",
      zh: "私钥",
      hi: "प्राइवेट की",
      ar: "المفتاح الخاص",
      pt: "chave privada",
      fr: "clé privée",
      ja: "秘密鍵",
    };
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const blob = JSON.stringify({
        title: MESSAGES[locale].checker.secretTitle,
        body: MESSAGES[locale].checker.secretBody,
        link: MESSAGES[locale].checker.secretLink,
      });
      expect(blob, locale).toContain(recovery[locale]);
      expect(blob, locale).toContain(privateKey[locale]);
      expect(blob, locale).toContain("seed phrase");
      expect(blob, locale).toContain("private key");
      expect(blob, locale).not.toBe(JSON.stringify({
        title: en.checker.secretTitle,
        body: en.checker.secretBody,
        link: en.checker.secretLink,
      }));
      const header = readFileSync(
        new URL(`../i18n/messages/${locale}.ts`, import.meta.url),
        "utf8",
      );
      expect(header, locale).toContain("MACHINE-DRAFTED TRANSLATION");
      expect(header, locale).toContain("Needs review by a native speaker");
    }
  });
});
