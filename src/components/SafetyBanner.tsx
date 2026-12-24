"use client";

import { useMessages } from "@/i18n/MessagesProvider";

/** Keep the wallet labels together in the Spanish, Chinese, Hindi, Portuguese, and French banners. The words stay the same. */
function BannerPromise({ text, locale }: { text: string; locale: string }) {
  const labels =
    locale === "es"
      ? ["(seed phrase)", "(private key)"]
      : locale === "zh"
        ? [
            "助记词（seed phrase）",
            "私钥（private key）",
            "助记词 (seed phrase)",
            "私钥 (private key)",
            "（seed phrase）",
            "（private key）",
            "(seed phrase)",
            "(private key)",
          ]
        : locale === "hi"
          ? [
              "सीड फ्रेज़\u00a0(seed phrase)",
              "प्राइवेट की\u00a0(private key)",
              "(seed phrase)",
              "(private key)",
            ]
          : locale === "pt"
            ? [
                "frase de recuperação\u00a0(seed phrase)",
                "chave privada\u00a0(private key)",
                "(seed phrase)",
                "(private key)",
              ]
            : locale === "fr"
              ? [
                  "phrase secrète de récupération\u00a0(seed phrase)",
                  "clé privée\u00a0(private key)",
                  "(seed phrase)",
                  "(private key)",
                ]
              : [];
  if (labels.length === 0) return <strong>{text}</strong>;
  const pattern = new RegExp(`(${labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  const parts = text.split(pattern);
  return (
    <strong>
      {parts.map((part, index) =>
        labels.includes(part) ? (
          <span key={index} className="banner-keep">
            {part}
          </span>
        ) : locale === "zh" ? (
          part
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </strong>
  );
}

export function SafetyBanner() {
  const { locale, messages } = useMessages();
  return (
    <div className="safety-banner" role="region" aria-label={messages.bannerRegion} data-read="block">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
      <span>
        <BannerPromise text={messages.banner} locale={locale} />
      </span>
    </div>
  );
}
