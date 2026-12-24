"use client";

import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";

export function SkipLink() {
  const { messages } = useMessages();
  return (
    <a className="skip-link" href="#main">
      {messages.skip}
    </a>
  );
}

export function TranslationNotice() {
  const { locale, messages } = useMessages();
  if (locale === "en" || locale === "ar" || locale === "ja" || locale === "es" || locale === "zh" || locale === "hi" || locale === "pt" || locale === "fr") return null;
  return (
    <p className="translation-notice" role="region" aria-label={messages.reviewRegion}>
      <RichText locale={locale} text={messages.review} />
    </p>
  );
}
