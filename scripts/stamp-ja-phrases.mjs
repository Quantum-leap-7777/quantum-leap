/**
 * Mark Japanese static pages so lines wrap between phrases.
 * Inserts <wbr> between BudouX phrases and adds the ja-phrases class.
 * Visible wording stays the same. Other languages are left unchanged.
 */
import fs from "node:fs";
import path from "node:path";
import { loadDefaultJapaneseParser } from "budoux";
import { phrasePieces, pieceNeedsKeep } from "./ja-phrase-split.mjs";
import { localeFromOutFile } from "./stamp-html-lang.mjs";

const parser = loadDefaultJapaneseParser();
// Title is RCDATA: tags inside it show up as literal text in the browser tab.
// Head metadata must stay plain text. Phrase breaks belong in visible body copy.
const SKIP = new Set(["script", "style", "textarea", "code", "pre", "noscript", "svg", "title", "head"]);
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;

function decode(text) {
  return text
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function encode(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function phraseHtmlText(text) {
  const decoded = decode(text);
  if (!JAPANESE.test(decoded)) return text;
  const phrases = phrasePieces(parser, decoded);
  if (phrases.length === 1 && !pieceNeedsKeep(phrases[0]) && !/[（(]$/.test(phrases[0])) return text;
  if (phrases.length <= 1 && !pieceNeedsKeep(decoded)) return text;
  return phrases
    .map((phrase) => {
      const encoded = encode(phrase);
      return pieceNeedsKeep(phrase) ? `<span class="ja-keep">${encoded}</span>` : encoded;
    })
    .join("<wbr>");
}

function tagName(tag) {
  const match = tag.match(/^<\/?\s*([a-zA-Z0-9-]+)/);
  return match ? match[1].toLowerCase() : "";
}

export function stampJaPhrases(html) {
  let out = "";
  let index = 0;
  while (index < html.length) {
    if (html.startsWith("<!--", index)) {
      const end = html.indexOf("-->", index + 4);
      const close = end < 0 ? html.length : end + 3;
      out += html.slice(index, close);
      index = close;
      continue;
    }
    if (html[index] === "<") {
      const end = html.indexOf(">", index);
      if (end < 0) {
        out += html.slice(index);
        break;
      }
      const tag = html.slice(index, end + 1);
      const name = tagName(tag);
      const opensSkip =
        name &&
        SKIP.has(name) &&
        !tag.startsWith("</") &&
        !tag.startsWith("<!") &&
        !tag.endsWith("/>");
      if (opensSkip) {
        const close = html.toLowerCase().indexOf(`</${name}>`, end + 1);
        const stop = close < 0 ? html.length : close + name.length + 3;
        out += html.slice(index, stop);
        index = stop;
        continue;
      }
      out += tag;
      index = end + 1;
      continue;
    }
    const next = html.indexOf("<", index);
    const text = html.slice(index, next < 0 ? html.length : next);
    out += phraseHtmlText(text);
    index = next < 0 ? html.length : next;
  }
  if (!/<html\b[^>]*\bclass="[^"]*\bja-phrases\b/.test(out)) {
    out = out.replace(/<html\b([^>]*)>/, '<html class="ja-phrases"$1>');
  }
  return out;
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

export function stampJaOutDir(outDir) {
  const files = walk(outDir);
  let stamped = 0;
  for (const file of files) {
    const relative = path.relative(outDir, file).split(path.sep).join("/");
    if (localeFromOutFile(relative) !== "ja") continue;
    const html = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, stampJaPhrases(html));
    stamped += 1;
  }
  return stamped;
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith("stamp-ja-phrases.mjs");
if (isDirectRun) {
  const outDir = path.resolve("out");
  const count = stampJaOutDir(outDir);
  console.log(`marked Japanese phrase breaks on ${count} html files`);
}
