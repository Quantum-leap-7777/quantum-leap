import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, type Locale } from "./locales";
import { getMessages } from "./messages";
import { richParts, richPlain } from "./richParts";

const BANNER = "We will never ask for your seed phrase or private key, and we never hold your funds.";

function strongText(text: string): string {
  return richParts(text)
    .filter((part) => part.kind === "strong")
    .map((part) => part.text)
    .join(" ");
}

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function markedStrings(locale: Locale): string[] {
  const m = getMessages(locale);
  return [
    m.home.lead,
    m.video.cards[4],
    m.safety.fieldBody,
    m.safety.guardrailsBody,
    m.home.scamBody,
    m.intro.slides[2].body[1],
    m.intro.slides[4].body[1],
    m.checker.intro,
    m.checker.secretBody,
    m.help.lead,
    m.help.closing,
    m.help.sections[0].steps[0],
    m.help.sections[0].steps[1],
    m.help.sections[1].steps[1],
    m.scam.steps[0],
    m.scam.sign.steps[0],
    m.scam.secretBody,
    m.scam.habit,
    m.scam.reasons.asksSecret,
    m.scam.reasons.verifyWallet,
    m.scam.reasons.urgency,
    m.scam.reasons.remoteApp,
    m.scam.reasons.quantumMigration,
    m.scam.reasons.deepfake,
    m.scam.reasons.stockOffer,
    m.scam.reasons.fxTrap,
    m.scam.reasons.memeTrap,
    m.verify.steps[0],
    m.verify.steps[1],
    m.verify.secretBody,
    m.verify.checklist[0],
    m.verify.checklist[1],
    m.guardrails.lead,
    m.guardrails.practiceNote,
    m.guardrails.steps[0],
    m.guardrails.secretBody,
    m.guardrails.guide[0].body,
    m.guardrails.guide[5].body,
    m.guardrails.blueprint[2].body,
    m.safety.lead,
    m.footer.legal,
    m.qa.promises[1],
    m.qa.promises[2],
    m.soon.org.sections[3].blocks[0].kind === "ul"
      ? m.soon.org.sections[3].blocks[0].items[3]
      : "",
  ];
}

describe("bold safety tips", () => {
  it("keeps the top banner as one unmarked promise", () => {
    expect(getMessages("en").banner).toBe(BANNER);
    const banner = source("../components/SafetyBanner.tsx");
    expect(banner).toContain("messages.banner");
    expect(banner).toContain("<strong>");
    expect(banner).toContain('className="banner-keep"');
    expect(banner).toContain("(seed phrase)");
    expect(banner).toContain("(private key)");
    for (const locale of LOCALES) {
      expect(getMessages(locale).banner, locale).not.toContain("**");
    }
  });

  it("marks the critical safety sentences in every locale", () => {
    for (const locale of LOCALES) {
      for (const text of markedStrings(locale)) {
        expect(text, locale).toContain("**");
        expect(text.split("**").length % 2, `${locale} ${text}`).toBe(1);
        const bold = strongText(text);
        expect(bold.length, `${locale} ${text}`).toBeGreaterThan(4);
        expect(richPlain(text), locale).not.toContain("**");
        expect(richPlain(text), locale).not.toContain("*");
      }
    }
  });

  it("puts the English tips a phone reader scans for inside strong text", () => {
    const m = getMessages("en");
    expect(strongText(m.verify.steps[0])).toContain("Never paste a seed phrase or private key.");
    expect(strongText(m.verify.steps[1])).toContain(
      "from their official website, not from the same DM or post.",
    );
    expect(strongText(m.scam.steps[0])).toContain("Never copy your seed phrase or private key.");
    expect(strongText(m.scam.habit)).toContain("Do not sign while someone is rushing you.");
    expect(strongText(m.scam.reasons.asksSecret)).toContain("Nobody real ever needs those.");
    expect(strongText(m.scam.reasons.verifyWallet)).toContain("Hang up, and open the app you already use.");
    expect(strongText(m.help.sections[0].steps[0])).toContain(
      "Move what is left to a new wallet, with new words, before you do anything else.",
    );
    expect(strongText(m.help.sections[1].steps[1])).toContain(
      "Nobody real ever needs your recovery words (your seed phrase) or your private key.",
    );
    expect(strongText(m.intro.slides[2].body[1])).toContain("Never share your recovery words.");
    expect(strongText(m.home.lead)).toContain("it never asks for a seed phrase.");
    expect(strongText(m.checker.secretBody)).toContain("Never paste these anywhere.");
  });

  it("renders those tips through RichText, so markers do not leak", () => {
    const files = [
      "../components/WelcomeIntro.tsx",
      "../components/AddressChecker.tsx",
      "../components/ScamChecker.tsx",
      "../components/SignChecker.tsx",
      "../components/VerifyChecker.tsx",
      "../components/GuardrailsSimulator.tsx",
      "../views/pages.tsx",
      "../views/ScamPage.tsx",
      "../views/VerifyPage.tsx",
      "../views/GuardrailsPage.tsx",
      "../views/HelpPage.tsx",
      "../components/CaptionedIntro.tsx",
      "./ArticleView.tsx",
    ];
    for (const file of files) {
      const text = source(file);
      expect(text, file).toContain("RichText");
      expect(text, file).not.toContain("dangerouslySetInnerHTML");
    }
    expect(source("../components/VerifyChecker.tsx")).toContain("<RichText text={step}");
    expect(source("../components/ScamChecker.tsx")).toContain("<RichText text={step}");
    expect(source("../components/SignChecker.tsx")).toContain("<RichText text={step}");
    expect(source("../components/WelcomeIntro.tsx")).toContain("<RichText text={paragraph}");
    expect(source("../views/HelpPage.tsx")).toContain("<RichText text={step}");
    expect(source("../components/CaptionedIntro.tsx")).toContain("<RichText text={card}");
    expect(source("../views/pages.tsx")).toContain("text={m.home.lead}");
    expect(source("../components/AddressChecker.tsx")).toContain("text={copy.intro}");
    expect(source("../components/AddressChecker.tsx")).toContain("<strong key={index}>");
    expect(source("../views/VerifyPage.tsx")).toContain("text={item}");
    expect(source("../views/ScamPage.tsx")).toContain("text={scam.habit}");
  });

  it("leaves placeholders and no-script notes free of markup tokens", () => {
    for (const locale of LOCALES) {
      const m = getMessages(locale);
      const plain = [
        m.banner,
        m.checker.placeholder,
        m.checker.noscript,
        m.scam.placeholder,
        m.scam.sign.placeholder,
        m.scam.noscript,
        m.scam.sign.noscript,
        m.verify.messagePlaceholder,
        m.verify.signaturePlaceholder,
        m.verify.addressPlaceholder,
        m.verify.noscript,
        m.guardrails.dailyPlaceholder,
        m.guardrails.allowedPlaceholder,
        m.guardrails.recipientPlaceholder,
        m.guardrails.noscript,
      ];
      for (const text of plain) {
        expect(text, locale).not.toContain("**");
        expect(text, locale).not.toContain("<strong>");
      }
    }
  });
});
