import { localeFontLinks } from "./fonts";
import type { Locale } from "./locales";

/** Hoisted into <head> by the app router. Preloads only the hero heading weight. */
export function FontLinks({ locale }: { locale: Locale }) {
  const { stylesheets, preload } = localeFontLinks(locale);
  return (
    <>
      {preload ? (
        <link
          rel="preload"
          href={preload}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      ) : null}
      {stylesheets.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
    </>
  );
}
