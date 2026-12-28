/**
 * Fail the production build when a static HTML document title or other
 * plain-text metadata field contains raw HTML tags. Japanese phrase markup
 * belongs in visible body copy, not in <title> or meta content.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { localeFromOutFile, STAMP_LOCALES } from "./stamp-html-lang.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROUTES = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/routes.json"), "utf8"));
const PLAIN_META = new Set([
  "description",
  "og:title",
  "og:description",
  "twitter:title",
  "twitter:description",
]);
const RAW_TAG = /<\/?[a-zA-Z!?]/;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  if (!match) return "";
  return match[2] ?? match[3] ?? "";
}

export function outFileForRoute(locale, route) {
  const prefix = locale === "en" ? "" : `${locale}/`;
  if (route === "/") return `${prefix}index.html`;
  return `${prefix}${route.replace(/^\//, "")}index.html`;
}

export function plainMetadataIssues(html, file = "document") {
  const issues = [];
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length === 0) {
    issues.push(`${file}: missing <title>`);
  }
  for (const match of titles) {
    const inner = match[1];
    if (inner.includes("<") || inner.includes(">") || RAW_TAG.test(inner)) {
      issues.push(`${file}: <title> contains raw HTML: ${inner}`);
    }
  }

  for (const match of html.matchAll(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const tag = match[0];
    const key = (attr(tag, "property") || attr(tag, "name")).toLowerCase();
    if (!PLAIN_META.has(key)) continue;
    const content = decodeEntities(attr(tag, "content"));
    if (content.includes("<") || content.includes(">") || RAW_TAG.test(content)) {
      issues.push(`${file}: ${key} contains raw HTML: ${content}`);
    }
  }
  return issues;
}

export function missingRouteFiles(outDir) {
  const missing = [];
  for (const locale of STAMP_LOCALES) {
    for (const route of ROUTES) {
      const relative = outFileForRoute(locale, route);
      if (!fs.existsSync(path.join(outDir, relative))) {
        missing.push(relative);
      }
    }
  }
  return missing;
}

export function checkPlainMetadata(outDir) {
  if (!fs.existsSync(outDir)) {
    throw new Error(`No built pages found in ${outDir}. Run npm run build first.`);
  }
  const issues = [];
  const missing = missingRouteFiles(outDir);
  for (const relative of missing) {
    issues.push(`missing built page ${relative}`);
  }

  const files = walk(outDir);
  if (files.length === 0) {
    issues.push(`no HTML files in ${outDir}`);
  }

  const seenLocales = new Set();
  for (const file of files) {
    const relative = path.relative(outDir, file).split(path.sep).join("/");
    seenLocales.add(localeFromOutFile(relative));
    const html = fs.readFileSync(file, "utf8");
    issues.push(...plainMetadataIssues(html, relative));
  }

  for (const locale of STAMP_LOCALES) {
    if (!seenLocales.has(locale)) {
      issues.push(`no built HTML for locale ${locale}`);
    }
  }
  return issues;
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith("check-plain-metadata.mjs");
if (isDirectRun) {
  const outDir = path.resolve(process.argv[2] || "out");
  const issues = checkPlainMetadata(outDir);
  if (issues.length > 0) {
    console.error("Plain-text metadata check failed:");
    for (const issue of issues) console.error(`- ${issue}`);
    process.exit(1);
  }
  console.log(
    `Plain-text metadata check passed: ${STAMP_LOCALES.length} locales, ${ROUTES.length} routes, titles and descriptions contain no HTML tags.`,
  );
}
