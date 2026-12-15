"use client";

import { usePathname } from "next/navigation";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { localeFromPath } from "@/i18n/locales";

export function SkipLink() {
  const pathname = usePathname() ?? "/";
  const messages = getMessages(localeFromPath(pathname) ?? "en");
  return (
    <a className="skip-link" href="#main">
      {messages.skip}
    </a>
  );
}

export function TranslationNotice() {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  if (locale === "en") return null;
  return (
    <p className="translation-notice" role="note">
      <RichText locale={locale} text={getMessages(locale).review} />
    </p>
  );
}
