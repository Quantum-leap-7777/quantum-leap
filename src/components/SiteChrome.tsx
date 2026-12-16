"use client";

import dynamic from "next/dynamic";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SafetyBanner } from "@/components/SafetyBanner";
import { SkipLink, TranslationNotice } from "@/components/TranslationNotice";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { MessagesProvider } from "@/i18n/MessagesProvider";
import type { Locale } from "@/i18n/locales";
import type { Messages } from "@/i18n/messages/en";

const ReadAloud = dynamic(() => import("@/components/ReadAloud"));

export function SiteChrome({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}) {
  return (
    <MessagesProvider locale={locale} messages={messages}>
      <SkipLink />
      <TranslationNotice />
      <SafetyBanner />
      <SiteHeader />
      <main id="main" className="site-main" tabIndex={-1}>
        <ReadAloud />
        <WelcomeIntro>{children}</WelcomeIntro>
      </main>
      <SiteFooter />
    </MessagesProvider>
  );
}
