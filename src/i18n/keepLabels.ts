import { createElement, type ReactNode } from "react";
import type { Locale } from "./locales";

/** Longest phrases first, so a wallet label stays with its English name. */
const KEEP_PHRASES = [
  "助记词（seed phrase）",
  "私钥（private key）",
  "助记词 (seed phrase)",
  "私钥 (private key)",
  "（seed phrase）",
  "（private key）",
  "(seed phrase)",
  "(private key)",
  "能被看到，并不等于有危险。",
  "能被看到，并不等于有危险，",
  "看见公钥，并不等于有危险。",
  "量子计算机",
  "安全指南",
  "检查链接",
  "实用指南",
  "来检查。",
  "也从来不要求助记词。",
  "后量子",
  "致力于",
  "露出来",
  "可以问",
  "慢慢来",
  "习惯",
  "看不到",
  "同一件事。",
  "助记词",
  "私钥",
  "钱包",
  "公钥",
  "这里",
  "这样",
  "लेन-देन",
];

const KEEP_SET = new Set(KEEP_PHRASES);
const KEEP_PATTERN = new RegExp(
  `(${KEEP_PHRASES.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
);

function keepLocalePhrases(text: string, locale: Locale): ReactNode {
  if (locale === "fr") {
    return text.split(/(\(seed phrase\)|\(private key\))/).map((part, index) =>
      part === "(seed phrase)" || part === "(private key)"
        ? createElement("span", { key: index, className: "keep-label" }, part)
        : part,
    );
  }
  if (locale !== "zh" && locale !== "hi") return text;
  return text.split(KEEP_PATTERN).map((part, index) =>
    KEEP_SET.has(part) ? createElement("span", { key: index, className: "keep-label" }, part) : part,
  );
}

/** Keep short Chinese or Hindi phrases and the English wallet labels on one line. The words stay the same. */
export function KeepLabels({ text, locale }: { text: string; locale: Locale }): ReactNode {
  if (!text.includes("P-256")) return keepLocalePhrases(text, locale);
  return text.split(/(P-256)/g).flatMap((part, index) => {
    if (!part) return [];
    if (part === "P-256") {
      return [
        createElement(
          "bdi",
          { key: `p256-${index}`, dir: "ltr", className: "keep-label keep-token" },
          part,
        ),
      ];
    }
    return [keepLocalePhrases(part, locale)];
  });
}
