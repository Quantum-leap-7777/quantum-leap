/**
 * Japanese phrase breaks for browsers that do not keep BudouX markup after
 * hydration. Inserts <wbr> between phrases. Does not change the visible words.
 * Other languages never load this file.
 */
import { loadDefaultJapaneseParser } from "budoux";
import { phrasePieces, pieceNeedsKeep } from "./ja-phrase-split.mjs";

const parser = loadDefaultJapaneseParser();
const SKIP = new Set([
  "SCRIPT",
  "STYLE",
  "TEXTAREA",
  "CODE",
  "PRE",
  "NOSCRIPT",
  "SVG",
  "TITLE",
  "HEAD",
]);
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff（）()]/;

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
  if (node.parentElement?.closest(".ja-keep")) return;
  const phrases = phrasePieces(parser, text);
  const needsMarkup = phrases.length > 1 || phrases.some((phrase) => pieceNeedsKeep(phrase));
  if (!needsMarkup) return;
  const fragment = document.createDocumentFragment();
  phrases.forEach((phrase, index) => {
    if (index > 0) fragment.appendChild(document.createElement("wbr"));
    if (pieceNeedsKeep(phrase)) {
      const keep = document.createElement("span");
      keep.className = "ja-keep";
      keep.appendChild(document.createTextNode(phrase));
      fragment.appendChild(keep);
    } else {
      fragment.appendChild(document.createTextNode(phrase));
    }
  });
  node.parentNode?.replaceChild(fragment, node);
}

function glueOpeningParens(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue ?? "";
    if (!/[（(]$/.test(text) || skipped(node)) continue;
    const parent = node.parentNode;
    if (!parent || parent.closest?.(".ja-keep")) continue;
    let next = node.nextSibling;
    let host = parent;
    while (!next && host && host !== document.body) {
      next = host.nextSibling;
      host = host.parentNode;
    }
    while (next && next.nodeType === Node.TEXT_NODE && !(next.nodeValue ?? "").trim()) next = next.nextSibling;
    if (!next || !host) continue;
    const keep = document.createElement("span");
    keep.className = "ja-keep";
    node.nodeValue = text.slice(0, -1);
    keep.appendChild(document.createTextNode(text.slice(-1)));
    host.insertBefore(keep, next);
    keep.appendChild(next);
    const after = keep.nextSibling;
    const afterText = after?.nodeType === Node.TEXT_NODE ? after : after?.firstChild;
    if (afterText && afterText.nodeType === Node.TEXT_NODE && /^[）)]/.test(afterText.nodeValue ?? "")) {
      const close = afterText.nodeValue ?? "";
      keep.appendChild(document.createTextNode(close[0]));
      afterText.nodeValue = close.slice(1);
    }
  }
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
    glueOpeningParens(document.body);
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

function reactHydrated() {
  const probe = document.querySelector("h1") || document.body;
  if (!probe) return false;
  return Object.keys(probe).some(
    (key) => key.startsWith("__reactFiber$") || key.startsWith("__reactProps$"),
  );
}

function afterHydration(cb) {
  const run = () => {
    if (reactHydrated()) {
      // Hydration can still be finishing after the first fiber appears.
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 0));
      idle(() => cb());
      return;
    }
    requestAnimationFrame(run);
  };
  run();
}

// `load` can fire before React 19 finishes hydrating, especially on a slow CPU.
// Phrase markup splits text nodes, so applying it early causes React error #418
// and a client redraw that wipes nodes inserted outside React, including #from=.
function boot() {
  afterHydration(start);
}
if (document.readyState === "complete") boot();
else window.addEventListener("load", boot);
