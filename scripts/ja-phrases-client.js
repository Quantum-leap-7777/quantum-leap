/**
 * Japanese phrase breaks for browsers that do not keep BudouX markup after
 * hydration. Inserts <wbr> between phrases. Does not change the visible words.
 * Other languages never load this file.
 */
import { loadDefaultJapaneseParser } from "budoux";
import { phrasePieces } from "./ja-phrase-split.mjs";

const parser = loadDefaultJapaneseParser();
const SKIP = new Set([
  "SCRIPT",
  "STYLE",
  "TEXTAREA",
  "CODE",
  "PRE",
  "NOSCRIPT",
  "SVG",
]);
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;

function skipped(node) {
  let current = node.parentElement;
  while (current) {
    if (SKIP.has(current.tagName)) return true;
    current = current.parentElement;
  }
  return false;
}

function phraseNode(node) {
  const text = node.nodeValue ?? "";
  if (!JAPANESE.test(text) || skipped(node)) return;
  const phrases = phrasePieces(parser, text);
  if (phrases.length <= 1) return;
  const fragment = document.createDocumentFragment();
  phrases.forEach((phrase, index) => {
    if (index > 0) fragment.appendChild(document.createElement("wbr"));
    fragment.appendChild(document.createTextNode(phrase));
  });
  node.parentNode?.replaceChild(fragment, node);
}

function phraseTree(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) phraseNode(node);
}

function start() {
  const japanesePage = () =>
    document.documentElement.lang === "ja" || location.pathname === "/ja" || location.pathname.startsWith("/ja/");
  if (!japanesePage()) return;
  let applying = false;
  const apply = () => {
    if (applying || !japanesePage()) return;
    applying = true;
    phraseTree(document.body);
    document.documentElement.classList.add("ja-phrases");
    applying = false;
  };
  apply();
  const observer = new MutationObserver(() => {
    apply();
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}

// Wait until load so the first pass does not rewrite text that React is still hydrating.
if (document.readyState === "complete") start();
else window.addEventListener("load", start);
