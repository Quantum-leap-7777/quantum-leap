import { notFound } from "next/navigation";
import { SiteChrome } from "@/components/SiteChrome";
import { FontLinks } from "@/i18n/FontLinks";
import { isLocale, LOCALES } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";
import { chromeMessages } from "@/i18n/slices";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <FontLinks locale={locale} />
      <SiteChrome locale={locale} messages={chromeMessages(getMessages(locale))}>
        {children}
      </SiteChrome>
    </>
  );
}
