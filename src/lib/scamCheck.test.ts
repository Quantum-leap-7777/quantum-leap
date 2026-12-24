import { readFileSync } from "node:fs";
import { domainToUnicode } from "node:url";
import { describe, expect, it } from "vitest";
import { en } from "../i18n/messages/en";
import { MESSAGES } from "../i18n/messages";
import { LOCALES, type Locale } from "../i18n/locales";
import { homeClientPayload } from "../i18n/slices";
import {
  CHECKLIST_ORDER,
  FINDING_CODES,
  checkScam,
  decodeHostName,
  looksLikeSecret,
  officialDomains,
  type FindingCode,
  type ScamResult,
} from "./scamCheck";

const FAKE_SEED =
  "correct horse battery staple moon river piano cactus waffle igloo muffin planet";
const ABANDON =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const PRIVATE_KEY = `0x${"ab".repeat(32)}`;

function codes(result: ScamResult): FindingCode[] {
  return result.kind === "warnings" ? result.findings.map((finding) => finding.code) : [];
}

describe("secrets are refused before any other check", () => {
  it("recognizes a made-up 12-word phrase", () => {
    expect(looksLikeSecret(FAKE_SEED)).toBe(true);
    expect(checkScam(FAKE_SEED)).toEqual({ kind: "secret" });
  });

  it("recognizes a 12-word and a 24-word BIP39 phrase, including one line inside a note", () => {
    expect(checkScam(ABANDON)).toEqual({ kind: "secret" });
    const twentyFour = ABANDON.split(" ").concat(ABANDON.split(" ")).join(" ");
    expect(twentyFour.split(" ")).toHaveLength(24);
    expect(checkScam(twentyFour).kind).toBe("secret");
    expect(checkScam(`they wrote:\n${ABANDON}\nthanks`).kind).toBe("secret");
  });

  it("recognizes a 64-hex private key with or without 0x, and ignores a 40-hex address", () => {
    expect(PRIVATE_KEY.slice(2)).toHaveLength(64);
    expect(checkScam(PRIVATE_KEY)).toEqual({ kind: "secret" });
    expect(checkScam("ab".repeat(32))).toEqual({ kind: "secret" });
    expect(checkScam(`please hold ${PRIVATE_KEY} for me`).kind).toBe("secret");
    const address = `0x${"ab".repeat(20)}`;
    expect(address.slice(2)).toHaveLength(40);
    expect(looksLikeSecret(address)).toBe(false);
  });

  it("does not keep checking a secret that also contains scam wording", () => {
    expect(checkScam(`${ABANDON} verify your wallet now`).kind).toBe("secret");
  });

  it("does not treat a short sentence or an ordinary message as a seed", () => {
    expect(
      looksLikeSecret("please ignore this weird message and do not click the link now"),
    ).toBe(false);
    expect(checkScam("Hello, can we talk about the guide tomorrow?").kind).toBe("clear");
    expect(
      looksLikeSecret(
        "Hello friend, can we talk about the guide tomorrow after lunch and then decide what to read next week together",
      ),
    ).toBe(false);
  });
});

describe("link checks", () => {
  it("does not call a real official domain a look-alike", () => {
    const official = [
      "https://coinbase.com/",
      "https://www.coinbase.com/",
      "https://accounts.coinbase.com/signin",
      "https://metamask.io/",
      "https://wallet.metamask.io/",
      "https://ethereum.org/",
      "https://ethereum.org/guides/how-to-revoke-token-access/",
      "https://base.org/",
      "https://app.uniswap.org/swap",
      "https://phantom.com/",
      "https://www.ledger.com/",
      "https://trezor.io/",
      "https://www.binance.com/en",
      "https://pro.kraken.com/",
      "https://safe.global/",
      "https://www.safe.global/",
      "https://app.safe.global/",
      "https://app.safe.global/home",
      "https://blog.ethereum.org/",
      "https://eips.ethereum.org/EIPS/eip-4361",
      "https://www.base.org/blog/post-quantum-roadmap",
      "https://developers.uniswap.org/docs/protocols/permit2/overview",
      "https://docs.soliditylang.org/en/latest/units-and-global-variables.html",
      "https://csrc.nist.gov/pubs/fips/203/final",
      "https://www.nist.gov/",
      "https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356",
      "https://reportfraud.ftc.gov/",
      "https://www.ftc.gov/",
      "https://ic3.gov/",
      "https://www.ic3.gov/",
      "https://quantum-safe-switch.example/",
      "https://quantum-safe-switch.example/help/",
    ];
    expect(officialDomains()).toEqual([
      "coinbase.com",
      "metamask.io",
      "ethereum.org",
      "base.org",
      "uniswap.org",
      "phantom.com",
      "ledger.com",
      "trezor.io",
      "binance.com",
      "kraken.com",
      "safe.global",
      "soliditylang.org",
      "ethresear.ch",
      "nist.gov",
      "ftc.gov",
      "ic3.gov",
      "quantum-safe-switch.example",
    ]);
    for (const url of official) {
      expect(checkScam(url), url).toEqual({ kind: "clear" });
    }
    expect(codes(checkScam("https://database.com/"))).not.toContain("lookAlike");
    expect(checkScam("https://example.com/about").kind).toBe("clear");
  });

  it("flags a missing https address", () => {
    expect(codes(checkScam("http://example.com/inbox"))).toEqual(["notHttps"]);
    expect(codes(checkScam("example.com"))).toContain("notHttps");
  });

  it("flags punycode and mixed-script look-alike letters", () => {
    expect(decodeHostName("xn--cinbase-9ig.com")).toBe(domainToUnicode("xn--cinbase-9ig.com"));
    expect(codes(checkScam("https://xn--cinbase-9ig.com/"))).toEqual(
      expect.arrayContaining(["punycode", "mixedScript", "lookAlike"]),
    );
    expect(codes(checkScam("https://xn--pple-43d.com/"))).toEqual(
      expect.arrayContaining(["punycode", "mixedScript"]),
    );
  });

  it("flags look-alikes: extra words, swapped letters, a missing letter, and the wrong ending", () => {
    expect(codes(checkScam("https://coinbase-support.com/"))).toContain("lookAlike");
    expect(codes(checkScam("https://metamask-wallet.io/login"))).toContain("lookAlike");
    expect(codes(checkScam("https://coimbase.com/"))).toEqual(["lookAlike"]);
    expect(codes(checkScam("https://coinbas.com/"))).toEqual(["lookAlike"]);
    expect(codes(checkScam("https://base.com/"))).toEqual(["lookAlike"]);
    expect(codes(checkScam("https://coinbase.com.evil.example/login"))).toContain("lookAlike");
    expect(codes(checkScam("https://quantum-safe-switch-support.example/"))).toContain(
      "lookAlike",
    );
  });

  it("flags Safe look-alikes and leaves the real Safe names alone", () => {
    const fakes = [
      "https://safe-global.com/",
      "https://safeglobal.io/",
      "https://safe.globa1/",
      "https://saffe.global/",
      "https://safe-wallet-support.com/",
      "https://sfae.global/",
    ];
    for (const url of fakes) {
      expect(codes(checkScam(url)), url).toEqual(["lookAlike"]);
    }
    const innocent = [
      "https://safety.com/",
      "https://safest.com/",
      "https://save.com/",
      "https://sale.com/",
      "https://sale.global/",
      "https://stay-safe.com/",
      "https://safe-harbor.com/",
      "https://feel-safe.com/",
      "https://minister.com/",
      "https://solidity.org/",
      "https://github.com/ethereum/RIPs",
      "https://username.github.io/project",
      "https://origin.cursor.com/git/chad-karl/quantum-leap",
    ];
    for (const url of innocent) {
      expect(codes(checkScam(url)), url).not.toContain("lookAlike");
    }
    expect(codes(checkScam("https://ethresear.com/"))).toEqual(["lookAlike"]);
    expect(codes(checkScam("https://soliditylang.com/"))).toContain("lookAlike");
    expect(codes(checkScam("https://nist.com/"))).toEqual(["lookAlike"]);
    expect(codes(checkScam("https://reportfraud.ftc.com/"))).toContain("lookAlike");
    expect(codes(checkScam("https://ic3.com/"))).toEqual(["lookAlike"]);
  });

  it("flags an IP address host", () => {
    expect(codes(checkScam("https://203.0.113.10/login"))).toEqual(["ipHost"]);
    expect(codes(checkScam("https://[2001:db8::1]/"))).toEqual(["ipHost"]);
  });

  it("flags a shortened link", () => {
    expect(codes(checkScam("https://bit.ly/abc123"))).toEqual(["shortener"]);
    expect(codes(checkScam("https://tinyurl.com/example"))).toContain("shortener");
  });

  it("flags a very long subdomain", () => {
    expect(
      codes(checkScam("https://this-is-a-very-long-subdomain-name.example.com/")),
    ).toEqual(["longSubdomain"]);
  });

  it("flags pushy words in an address that is not the real site", () => {
    expect(codes(checkScam("https://claim-your-airdrop.example.com/"))).toEqual(
      expect.arrayContaining(["riskyWord"]),
    );
    expect(codes(checkScam("https://wallet-connect-bonus.example.com/"))).toContain(
      "riskyWord",
    );
    expect(codes(checkScam("https://ethereum.org/guides/recovery"))).not.toContain("riskyWord");
  });
});

describe("message checks", () => {
  it("flags a request for recovery words or a private key", () => {
    expect(codes(checkScam("Send me your seed phrase and I will fix it."))).toContain(
      "asksSecret",
    );
    expect(codes(checkScam("What is your private key?"))).toContain("asksSecret");
    expect(codes(checkScam("اكتب عبارة الاسترداد هنا"))).toContain("asksSecret");
  });

  it("flags a request to verify, sync, validate, or connect a wallet", () => {
    expect(codes(checkScam("Please verify your wallet to continue."))).toContain(
      "verifyWallet",
    );
    expect(codes(checkScam("Sync your wallet with our server."))).toContain("verifyWallet");
    expect(codes(checkScam("Validate the wallet before it expires."))).toContain(
      "verifyWallet",
    );
    expect(codes(checkScam("Please connect your wallet to finish support."))).toContain(
      "verifyWallet",
    );
  });

  it("flags a fake quantum migration, a copied voice, and a sign-to-claim trap", () => {
    expect(
      codes(
        checkScam(
          "URGENT: post-quantum migration. Upgrade your wallet now or you will lose your funds.",
        ),
      ),
    ).toEqual(expect.arrayContaining(["quantumMigration", "urgency"]));
    expect(codes(checkScam("This is a voice clone of your boss. Send the crypto now."))).toContain(
      "deepfake",
    );
    expect(codes(checkScam("Sign this message to claim your airdrop refund."))).toContain(
      "signClaim",
    );
    expect(checkScam("The guide explains post-quantum accounts in plain words.")).toEqual({
      kind: "clear",
    });
  });

  it("flags urgency and threats", () => {
    expect(
      codes(checkScam("Your account is suspended. You have 24 hours to act now.")),
    ).toContain("urgency");
  });

  it("flags prizes, airdrops, and doubling money", () => {
    expect(codes(checkScam("You won a prize. Claim your airdrop and double your eth."))).toContain(
      "prize",
    );
  });

  it("flags support that writes first", () => {
    expect(codes(checkScam("This is Coinbase support. We are contacting you about your account."))).toContain(
      "supportFirst",
    );
  });

  it("flags a request to move funds to another wallet", () => {
    expect(codes(checkScam("Move your funds to a safe wallet right away."))).toContain(
      "moveFunds",
    );
  });

  it("flags an app install or a screen share", () => {
    expect(
      codes(checkScam("Download this app and share your screen with the agent.")),
    ).toEqual(expect.arrayContaining(["remoteApp"]));
  });

  it("runs the link checks on addresses inside a message", () => {
    const result = checkScam(
      "Hello, open http://coinbase-support.com/verify before your account is suspended.",
    );
    expect(result.kind).toBe("warnings");
    if (result.kind !== "warnings") return;
    expect(result.findings.map((finding) => finding.code)).toEqual(
      expect.arrayContaining(["urgency", "notHttps", "lookAlike", "riskyWord"]),
    );
    expect(result.findings.some((finding) => finding.target?.includes("coinbase-support.com"))).toBe(
      true,
    );
  });

  it("leaves a calm note that only links to a real site without warning signs", () => {
    expect(
      checkScam("The guide lives at https://ethereum.org/security if you want to read it."),
    ).toEqual({ kind: "clear" });
  });

  it("flags pre-IPO, tokenized stock, currency arbitrage, missing-memo, and memecoin traps", () => {
    expect(
      codes(checkScam("Exclusive pre-IPO allocation. Buy these tokenized shares today.")),
    ).toContain("stockOffer");
    expect(
      codes(checkScam("Guaranteed currency arbitrage. Send USDT and no memo needed.")),
    ).toContain("fxTrap");
    expect(
      codes(checkScam("This honeypot lets you buy the memecoin, but you cannot sell the token.")),
    ).toContain("memeTrap");
    expect(codes(checkScam("Claim your memecoin with this fake claim link."))).toContain("memeTrap");
  });

  it("does not flag ordinary notes about stocks, memos, or memes", () => {
    expect(checkScam("The company announced an IPO next month.")).toEqual({ kind: "clear" });
    expect(checkScam("Please include the memo when you send the payment.")).toEqual({
      kind: "clear",
    });
    expect(checkScam("I bought a meme shirt and sold it later.")).toEqual({ kind: "clear" });
    expect(checkScam("Stocks closed higher today.")).toEqual({ kind: "clear" });
  });
});

describe("the checker stays on the device", () => {
  it("has no network and stores nothing", () => {
    const source = readFileSync(new URL("./scamCheck.ts", import.meta.url), "utf8");
    const detector = readFileSync(new URL("./secrets.ts", import.meta.url), "utf8");
    const ui = readFileSync(new URL("../components/ScamChecker.tsx", import.meta.url), "utf8");
    for (const file of [source, detector, ui]) {
      expect(file).not.toMatch(/\bfetch\s*\(/);
      expect(file).not.toContain("XMLHttpRequest");
      expect(file).not.toContain("WebSocket");
      expect(file).not.toContain("localStorage");
      expect(file).not.toContain("sessionStorage");
      expect(file).not.toContain("document.cookie");
      expect(file).not.toContain("sendBeacon");
    }
    expect(source).not.toContain('from "viem"');
    expect(source).not.toContain('from "@/lib/chains"');
  });

  it("uses the two allowed result titles and never calls a result safe or verified", () => {
    expect(en.scam.warningsTitle).toBe("Warning signs found.");
    expect(en.scam.clearTitle).toBe("No common warning signs found, but stay careful.");
    const blob = JSON.stringify(en.scam).toLowerCase();
    expect(blob).not.toMatch(/\bverified\b/);
    expect(blob).not.toMatch(/\bsafe\b/);
    expect(en.scam.habit).toContain("bookmark");
    expect(en.scam.habit.toLowerCase()).toContain("do not sign");
    expect(en.scam.title).toBe("Check before you click or sign.");
    expect(en.scam.secretBody).toContain("seed phrase");
    expect(en.scam.secretBody).toContain("private key");
  });

  it("keeps the article off the home client payload and covers every check in the checklist", () => {
    const payload = JSON.stringify(homeClientPayload(en));
    expect(payload).not.toContain(en.scam.clearTitle);
    expect(payload).not.toContain(en.scam.secretBody);
    expect(new Set(CHECKLIST_ORDER)).toEqual(new Set(FINDING_CODES));
    for (const code of FINDING_CODES) {
      expect(en.scam.reasons[code].length).toBeGreaterThan(20);
    }
    const page = readFileSync(new URL("../views/ScamPage.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    expect(page).not.toContain("use client");
    expect(page).toContain("<noscript>");
    expect(page).toContain("CHECKLIST_ORDER");
    expect(home).toContain('pathForLocale("/check-link/"');
    expect(home).toContain("m.home.scamLink");
  });

  it("uses each locale's words for recovery words and the private key", () => {
    const recovery: Record<Exclude<Locale, "en">, string> = {
      es: "frase de recuperación",
      zh: "助记词",
      hi: "सीड फ्रेज़",
      ar: "عبارة الاسترداد",
      pt: "frase de recuperação",
      fr: "phrase secrète de récupération",
      ja: "シードフレーズ",
    };
    const privateKey: Record<Exclude<Locale, "en">, string> = {
      es: "clave privada",
      zh: "私钥",
      hi: "प्राइवेट की",
      ar: "المفتاح الخاص",
      pt: "chave privada",
      fr: "clé privée",
      ja: "秘密鍵",
    };
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      const blob = JSON.stringify(MESSAGES[locale].scam);
      expect(blob, locale).toContain(recovery[locale]);
      expect(blob, locale).toContain(privateKey[locale]);
      expect(blob, locale).toContain("seed phrase");
      expect(blob, locale).toContain("private key");
    }
  });
});
