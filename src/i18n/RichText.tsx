import Link from "next/link";
import type { Locale } from "./locales";
import { pathForLocale } from "./locales";
import { richParts } from "./richParts";

export function RichText({ text, locale }: { text: string; locale: Locale }) {
  return (
    <>
      {richParts(text).map((part, index) => {
        if (part.kind === "strong") return <strong key={index}>{part.text}</strong>;
        if (part.kind === "em") return <em key={index}>{part.text}</em>;
        if (part.kind === "link") {
          if (part.href.startsWith("/")) {
            return (
              <Link key={index} href={pathForLocale(part.href, locale)}>
                {part.text}
              </Link>
            );
          }
          return (
            <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">
              {part.text}
            </a>
          );
        }
        return <span key={index}>{part.text}</span>;
      })}
    </>
  );
}
