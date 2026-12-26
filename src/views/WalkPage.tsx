import { CaptionedIntro } from "@/components/CaptionedIntro";
import { Walkthrough } from "@/components/Walkthrough";
import type { Locale } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";
import { walkClientPayload } from "@/i18n/slices";

export function WalkPage({ locale }: { locale: Locale }) {
  return (
    <>
      <CaptionedIntro locale={locale} />
      <Walkthrough {...walkClientPayload(getMessages(locale))} />
    </>
  );
}
