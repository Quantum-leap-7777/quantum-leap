/**
 * Static export renders every page through one root layout, so the HTML tag
 * would otherwise stay lang="en". This stamps the real language and direction
 * into each built file. English unprefixed pages stay lang="en".
 */
import fs from "node:fs";
import path from "node:path";

export const HTML_LANG = {
  en: "en",
  es: "es",
  zh: "zh-Hans",
  hi: "hi",
  ar: "ar",
  pt: "pt-BR",
  fr: "fr",
  ja: "ja",
};

export const STAMP_LOCALES = Object.keys(HTML_LANG);

export function localeFromOutFile(relativePosix) {
  const first = relativePosix.split("/").filter(Boolean)[0];
  if (first && STAMP_LOCALES.includes(first)) return first;
  return "en";
}

export function stampHtml(html, locale) {
  const lang = HTML_LANG[locale] ?? "en";
  const dir = locale === "ar" ? "rtl" : "ltr";
  return html.replace(/<html\b([^>]*)>/, (_full, attrs) => {
    const rest = String(attrs)
      .replace(/\s*lang="[^"]*"/g, "")
      .replace(/\s*dir="[^"]*"/g, "");
    return `<html lang="${lang}" dir="${dir}"${rest}>`;
  });
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

export function stampOutDir(outDir) {
  const files = walk(outDir);
  for (const file of files) {
    const relative = path.relative(outDir, file).split(path.sep).join("/");
    const locale = localeFromOutFile(relative);
    const html = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, stampHtml(html, locale));
  }
  return files.length;
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith("stamp-html-lang.mjs");
if (isDirectRun) {
  const outDir = path.resolve("out");
  const count = stampOutDir(outDir);
  console.log(`stamped lang and dir on ${count} html files`);
}
