import Link from "next/link";
import type { Locale } from "./locales";
import { pathForLocale } from "./locales";
import { KeepLabels } from "./keepLabels";
import { richParts } from "./richParts";

export { KeepLabels };

export function RichText({ text, locale }: { text: string; locale: Locale }) {
  return (
    <>
      {richParts(text).map((part, index) => {
        if (part.kind === "strong") {
          return (
            <strong key={index}>
              <KeepLabels text={part.text} locale={locale} />
            </strong>
          );
        }
        if (part.kind === "em") {
          return (
            <em key={index}>
              <KeepLabels text={part.text} locale={locale} />
            </em>
          );
        }
        if (part.kind === "link") {
          if (part.href.startsWith("/")) {
            return (
              <Link key={index} href={pathForLocale(part.href, locale)}>
                <KeepLabels text={part.text} locale={locale} />
              </Link>
            );
          }
          return (
            <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">
              <KeepLabels text={part.text} locale={locale} />
            </a>
          );
        }
        return (
          <span key={index}>
            <KeepLabels text={part.text} locale={locale} />
          </span>
        );
      })}
    </>
  );
}
