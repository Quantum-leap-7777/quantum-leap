import { describe, expect, it } from "vitest";
import { phraseHtmlText, stampJaPhrases } from "../../scripts/stamp-ja-phrases.mjs";

describe("Japanese phrase breaks", () => {
  it("keeps ウォレット, シードフレーズ, and 動きません together", () => {
    const heading = phraseHtmlText(
      "暗号資産をしまうウォレットの鍵が、見えているかを見てみます。何も動きません。",
    );
    expect(heading).toContain("ウォレット");
    expect(heading).not.toContain("ウォレ<wbr>ット");
    expect(heading).toContain("動きません");
    expect(heading).not.toContain("動<wbr>きません");
    expect(heading.replaceAll("<wbr>", "")).toBe(
      "暗号資産をしまうウォレットの鍵が、見えているかを見てみます。何も動きません。",
    );

    const help = phraseHtmlText("このページはシードフレーズ（seed phrase）も秘密鍵（private key）も入力を求めません。");
    expect(help).toContain("シードフレーズ");
    expect(help).not.toContain("シードフレ<wbr>ーズ");
    expect(help.replaceAll("<wbr>", "")).toBe(
      "このページはシードフレーズ（seed phrase）も秘密鍵（private key）も入力を求めません。",
    );
  });

  it("marks only the Japanese html shell and leaves script text alone", () => {
    const html = stampJaPhrases(
      '<html lang="ja"><body><h1>何も動きません。</h1><script>const label = "何も動きません。";</script></body></html>',
    );
    expect(html.startsWith('<html class="ja-phrases" lang="ja">')).toBe(true);
    expect(html).toContain("<h1>");
    expect(html).toContain("<wbr>");
    expect(html).toContain('const label = "何も動きません。";');
    expect(html).not.toContain('const label = "何も<wbr>動きません。";');

    const withMarkupInScript = stampJaPhrases(
      '<html lang="ja"><body><script>if (a < b) label = "何も動きません。";</script><p>何も動きません。</p></body></html>',
    );
    expect(withMarkupInScript).toContain('if (a < b) label = "何も動きません。";');
    expect(withMarkupInScript).toContain("<p>何も<wbr>動きません。</p>");

    const withClassNameInScript = stampJaPhrases(
      '<html lang="ja"><body><script>document.documentElement.classList.remove("ja-phrases");</script><p>何も動きません。</p></body></html>',
    );
    expect(withClassNameInScript.startsWith('<html class="ja-phrases" lang="ja">')).toBe(true);
  });

  it("lets NFT and コレクション wrap apart without splitting コレクション", () => {
    const chip = phraseHtmlText("例: NFTコレクションへの許可");
    expect(chip).toContain("コレクション");
    expect(chip).not.toContain("コレク<wbr>ション");
    expect(chip.replaceAll("<wbr>", "")).toBe("例: NFTコレクションへの許可");
  });
});
