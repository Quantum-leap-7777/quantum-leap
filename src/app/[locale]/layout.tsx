import { notFound } from "next/navigation";
import { SiteChrome } from "@/components/SiteChrome";
import { fontStylesheet } from "@/i18n/fonts";
import { isLocale, LOCALES } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";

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
  const href = fontStylesheet(locale);
  return (
    <>
      {href ? <link rel="stylesheet" href={href} /> : null}
      <SiteChrome locale={locale} messages={getMessages(locale)}>
        {children}
      </SiteChrome>
    </>
  );
}
