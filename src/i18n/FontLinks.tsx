import { localeFontLinks } from "./fonts";
import type { Locale } from "./locales";

/** Hoisted into <head> by the app router. Preloads only the intro sentence face. */
export function FontLinks({ locale }: { locale: Locale }) {
  const { stylesheets, preload } = localeFontLinks(locale);
  return (
    <>
      {preload.map((href) => (
        <link
          key={href}
          rel="preload"
          href={href}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      ))}
      {stylesheets.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
    </>
  );
}
