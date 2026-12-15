import Link from "next/link";
import type { Locale } from "./locales";
import { pathForLocale } from "./locales";

const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

function renderPart(part: string, index: number, locale: Locale) {
  if (part.startsWith("**") && part.endsWith("**")) {
    return <strong key={index}>{part.slice(2, -2)}</strong>;
  }
  if (part.startsWith("*") && part.endsWith("*")) {
    return <em key={index}>{part.slice(1, -1)}</em>;
  }
  const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (link) {
    const label = link[1];
    const href = link[2];
    if (href.startsWith("/")) {
      return (
        <Link key={index} href={pathForLocale(href, locale)}>
          {label}
        </Link>
      );
    }
    return (
      <a key={index} href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  }
  return <span key={index}>{part}</span>;
}

export function RichText({ text, locale }: { text: string; locale: Locale }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, index) =>
        part === "" ? null : renderPart(part, index, locale),
      )}
    </>
  );
}
