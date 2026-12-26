#!/usr/bin/env node
/**
 * Lists the read-aloud route keys and, after a build, writes the page text
 * a recorder can read. This script does not create audio files.
 *
 *   node scripts/generate-read-aloud-audio.mjs
 *   node scripts/generate-read-aloud-audio.mjs --extract
 *
 * Then put clips in public/__cursor/assets/audio/<locale>/<routeKey>.mp3 and add
 * "<locale>/<routeKey>": "/__cursor/assets/audio/<locale>/<routeKey>.mp3" to public/__cursor/assets/audio/manifest.json.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROUTES = {
  "/": "home",
  "/paths/": "paths",
  "/paths/do-it-myself/": "paths-do-it-myself",
  "/paths/walk-me-through/": "paths-walk-me-through",
  "/paths/keep-me-safe/": "paths-keep-me-safe",
  "/paths/bring-someone/": "paths-bring-someone",
  "/paths/organizations/": "paths-organizations",
  "/safety/": "safety",
  "/field-guide/": "field-guide",
  "/help/": "help",
  "/check-link/": "check-link",
  "/verify/": "verify",
  "/guardrails/": "guardrails",
  "/faq/": "faq",
  "/qa/": "qa",
  "/share/": "share",
  "/about/": "about",
  "/working-group/": "working-group",
  "/tobyworld/": "tobyworld",
  "/license/": "license",
};

const LOCALES = ["en", "es", "zh", "hi", "ar", "pt", "fr", "ja"];

console.log("Manifest keys are <locale>/<routeKey>. Clip files go in public/__cursor/assets/audio/<locale>/.");
for (const locale of LOCALES) {
  for (const [route, key] of Object.entries(ROUTES)) {
    console.log(`${locale}/${key}\t${route}\t/__cursor/assets/audio/${locale}/${key}.mp3`);
  }
}

if (!process.argv.includes("--extract")) process.exit(0);

const outDir = path.resolve("out");
const textDir = path.resolve("tmp/read-aloud-text");
mkdirSync(textDir, { recursive: true });

function htmlFile(locale, route) {
  const prefix = locale === "en" ? "" : `${locale}/`;
  const rel = route === "/" ? `${prefix}index.html` : `${prefix}${route.slice(1)}index.html`;
  return path.join(outDir, rel);
}

function spokenText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
  return main
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

let wrote = 0;
for (const locale of LOCALES) {
  for (const [route, key] of Object.entries(ROUTES)) {
    const file = htmlFile(locale, route);
    try {
      if (!statSync(file).isFile()) continue;
    } catch {
      continue;
    }
    const text = spokenText(readFileSync(file, "utf8"));
    const dest = path.join(textDir, `${locale}-${key}.txt`);
    writeFileSync(dest, `${text}\n`);
    wrote += 1;
  }
}

if (wrote === 0) {
  console.error("No built pages found in out/. Run npm run build, then pass --extract.");
  process.exit(1);
}
console.log(`Wrote ${wrote} text files to tmp/read-aloud-text/.`);
