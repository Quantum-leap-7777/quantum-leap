"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { localeFromPath, pathForLocale } from "@/i18n/locales";

export default function NotFound() {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  const copy = getMessages(locale).notFound;
  return (
    <article className="page">
      <h1>{copy.title}</h1>
      <p>
        <RichText locale={locale} text={copy.body} />
      </p>
      <p>
        <Link href={pathForLocale("/", locale)}>{copy.home}</Link>
      </p>
    </article>
  );
}
