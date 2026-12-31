import { describe, expect, it } from "vitest";
import { MESSAGES } from "../i18n/messages";
import { LOCALES } from "../i18n/locales";
import { prepareSpoken } from "./spokenText";
import { collectPageReading, type ReadNode } from "./readAloud";

describe("spoken pronunciation", () => {
  it("spells acronyms and leaves the words on the page unchanged", () => {
    const spoken = prepareSpoken(
      "EIP-8141, EIP-7702, and Hegotá use ETH on Base. NIST FIPS 203. ML-DSA-44 and SLH-DSA-128.",
      "en",
    );
    expect(spoken).toContain("E I P 81 41");
    expect(spoken).toContain("E I P 77 02");
    expect(spoken).toContain("heh go tah");
    expect(spoken).toContain("ether");
    expect(spoken).toContain("Base");
    expect(spoken).not.toContain("Ethereum");
    expect(spoken).toContain("nist");
    expect(spoken).toContain("fips 203");
    expect(spoken).toContain("M L D S A 44");
    expect(spoken).toContain("S L H D S A 128");
    expect(spoken).not.toContain("Hegotá");
    expect(spoken).not.toContain("EIP-7702");
    expect(prepareSpoken("$TOBY and $TABOSHI on Pond AMM. LP burned.", "en")).toBe(
      "Toby and Taboshi on Pond A M M. L P burned.",
    );

    const visible = JSON.stringify(MESSAGES.en);
    expect(visible).toContain("Hegotá");
    expect(visible).toContain("Bogotá");
    expect(visible).toContain("Heze");
    expect(visible).toContain("Izar");
    expect(visible).toContain("EIP-7702");
    expect(visible).toContain("NIST");
    expect(prepareSpoken("Bogotá, Heze, and Izar", "en")).toBe("boh go tah, hee zee, and ee zar");
    expect(prepareSpoken("WebAuthn ES256 on P-256", "en")).toBe("web auth en E S 256 on P 256");
  });

  it("says the small words and drops a stray script that the page language does not use", () => {
    expect(prepareSpoken("ETH and Ethereum. Q1 2027. e.g. a note, i.e. this, A & B, 12/24 words, vs. a scam.", "en")).toBe(
      "ether and Ethereum. the first quarter of 2027. for example a note, that is this, A and B, 12 or 24 words, versus a scam.",
    );
    expect(prepareSpoken("Hello 你好 world", "en")).toBe("Hello world");
    expect(prepareSpoken("Base مرحبا Ethereum", "zh")).toBe("Base Ethereum");
    expect(prepareSpoken("EIP y Hegotá", "es")).toContain("E I P");
    expect(prepareSpoken("EIP y Hegotá", "es")).toContain("heh go tah");
    expect(prepareSpoken("A & B", "fr")).toBe("A et B");
    expect(prepareSpoken("A & B", "pt")).toBe("A e B");
    expect(prepareSpoken("Q1 2027", "ja")).toBe("2027年の第1四半期");
    expect(prepareSpoken("Q2 2027", "zh")).toBe("2027年第二季度");
    for (const locale of LOCALES) {
      expect(prepareSpoken("Base", locale)).toContain("Base");
      expect(prepareSpoken("Hegotá", locale)).toBe("heh go tah");
      expect(prepareSpoken("Bogotá", locale)).toBe("boh go tah");
      expect(prepareSpoken("Heze", locale)).toBe("hee zee");
      expect(prepareSpoken("Izar", locale)).toBe("ee zar");
    }
  });

  it("uses the spoken form when the page is read, not the printed form", () => {
    const main = el("main", {}, el("p", {}, text("EIP-7702 and Hegotá use ETH on Base.")));
    const spoken = collectPageReading(null, main, {
      addressPhrase: "your address",
      curiousLead: "For the curious:",
      locale: "en",
    })
      .map((segment) => segment.text)
      .join(" ");
    expect(spoken).toContain("E I P 77 02");
    expect(spoken).toContain("heh go tah");
    expect(spoken).toContain("ether on Base");
    expect(spoken).not.toContain("Hegotá");
  });
});

function el(name: string, attrs: Record<string, string>, ...kids: ReadNode[]): ReadNode {
  return {
    nodeType: 1,
    nodeName: name.toUpperCase(),
    childNodes: kids,
    getAttribute: (attr) => attrs[attr] ?? null,
  };
}

function text(value: string): ReadNode {
  return { nodeType: 3, nodeName: "#text", nodeValue: value };
}
