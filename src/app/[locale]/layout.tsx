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
      {locale === "ja" ? (
        <>
          <script
            dangerouslySetInnerHTML={{
              __html:
                '(function(){var marks=document.getElementsByTagName("wbr");for(var i=marks.length-1;i>=0;i--){var mark=marks[i];var parent=mark.parentNode;if(!parent)continue;parent.removeChild(mark);parent.normalize();}var keeps=document.querySelectorAll("span.ja-keep");for(var j=keeps.length-1;j>=0;j--){var span=keeps[j];var parent=span.parentNode;if(!parent)continue;while(span.firstChild)parent.insertBefore(span.firstChild,span);parent.removeChild(span);parent.normalize();}document.documentElement.classList.remove("ja-phrases");})();',
            }}
          />
          <script src="/ja-phrases.js" />
        </>
      ) : null}
    </>
  );
}
