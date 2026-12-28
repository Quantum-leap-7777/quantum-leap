import { readFileSync } from "node:fs";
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
    expect(help.replaceAll("<wbr>", "").replaceAll('<span class="ja-keep">', "").replaceAll("</span>", "")).toBe(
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

  it("leaves document titles and head metadata as plain text", () => {
    const html = stampJaPhrases(
      '<html lang="ja"><head><title>この案内を共有する · Quantum leap</title><meta name="description" content="自分で送れる落ち着いたリンクを作ります。"/></head><body><h1>この案内を共有する</h1></body></html>',
    );
    expect(html).toContain("<title>この案内を共有する · Quantum leap</title>");
    expect(html).not.toContain("<title>この<wbr>");
    expect(html).not.toContain('<title>この案内を共有する<wbr>');
    expect(html).toContain('<meta name="description" content="自分で送れる落ち着いたリンクを作ります。"/>');
    expect(html).toContain("<h1>この<wbr>案内を<wbr>共有する</h1>");
    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "";
    expect(title).not.toMatch(/[<>]/);
  });

  it("keeps English labels, のために, and a final 人。 together", () => {
    const banner = phraseHtmlText(
      "シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。",
    );
    expect(banner).toContain("（seed phrase）");
    expect(banner).toContain("（private key）");
    expect(banner).toContain('class="ja-keep"');
    expect(banner).not.toContain("seed<wbr>phrase");
    expect(banner).not.toContain("private<wbr>key");
    expect(banner.replaceAll("<wbr>", "").replaceAll('<span class="ja-keep">', "").replaceAll("</span>", "")).toBe(
      "シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。",
    );

    const lead = phraseHtmlText(
      "2026年12月17日、Base は創設メンバー 33 団体によるポスト量子ワーキンググループを発表しました。",
    );
    expect(lead).toContain('<span class="ja-keep">33 団体に</span>');
    expect(lead).not.toContain("33 <wbr>団体");
    expect(lead.replaceAll("<wbr>", "").replaceAll('<span class="ja-keep">', "").replaceAll("</span>", "")).toBe(
      "2026年12月17日、Base は創設メンバー 33 団体によるポスト量子ワーキンググループを発表しました。",
    );

    const heading = phraseHtmlText("これに取り組んでいる人。");
    expect(heading).toContain("取り組んでいる人。");
    expect(heading).not.toContain("<wbr>人。");
    expect(heading.replaceAll("<wbr>", "")).toBe("これに取り組んでいる人。");

    const safety = phraseHtmlText("「移行」のためにシードフレーズ (seed phrase) や秘密鍵 (private key) を求めたりすることはありません。");
    expect(safety).toContain('<span class="ja-keep">「移行」のために</span>');
    expect(safety).not.toContain("の<wbr>ために");
    expect(safety).toContain('<span class="ja-keep">(seed phrase)</span>');
    expect(safety).toContain('<span class="ja-keep">(private key)</span>');
    expect(safety.replaceAll("<wbr>", "").replaceAll('<span class="ja-keep">', "").replaceAll("</span>", "")).toBe(
      "「移行」のためにシードフレーズ (seed phrase) や秘密鍵 (private key) を求めたりすることはありません。",
    );
  });

  it("lets NFT and コレクション wrap apart without splitting コレクション", () => {
    const chip = phraseHtmlText("例: NFTコレクションへの許可");
    expect(chip).toContain("コレクション");
    expect(chip).not.toContain("コレク<wbr>ション");
    expect(chip.replaceAll("<wbr>", "")).toBe("例: NFTコレクションへの許可");
  });

  it("waits for React hydration before rewriting Japanese text nodes", () => {
    const client = readFileSync(new URL("../../scripts/ja-phrases-client.js", import.meta.url), "utf8");
    expect(client).toContain("reactHydrated");
    expect(client).toContain("__reactFiber$");
    expect(client).toContain("afterHydration(start)");
    expect(client).not.toContain('window.addEventListener("load", start)');
  });
});
