#!/usr/bin/env node
/**
 * Records the English read-aloud clips.
 *
 *   npm run build
 *   node scripts/generate-en-read-aloud.mjs
 *
 * The spoken text uses the same reader rules as the page: skipped navigation,
 * clean pronunciation, the safety line on Home, and the closing reminder.
 * Needs a local static server for out/, edge-tts, and ffmpeg.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ROUTES = JSON.parse(readFileSync(path.join(ROOT, "src/lib/routes.json"), "utf8"));
const ROUTE_KEYS = {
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
const ONLY = (process.env.READ_ALOUD_ONLY || "")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

const VOICE = process.env.READ_ALOUD_VOICE || "en-US-AvaMultilingualNeural";
const RATE = process.env.READ_ALOUD_RATE || "-4%";
const BASE = process.env.READ_ALOUD_BASE || "http://127.0.0.1:4260";
const BANNER = "We will never ask for your seed phrase or private key, and we never hold your funds.";
const REMINDER =
  "A reminder: we will never ask for your seed phrase or private key, and we never hold your funds.";

const bundle = path.join(ROOT, "tmp/read-aloud-lib.js");
mkdirSync(path.dirname(bundle), { recursive: true });
const built = spawnSync(
  "npx",
  [
    "--yes",
    "esbuild",
    path.join(ROOT, "src/lib/readAloud.ts"),
    "--bundle",
    "--format=iife",
    "--global-name=ReadAloudLib",
    `--outfile=${bundle}`,
  ],
  { stdio: "inherit" },
);
if (built.status !== 0) process.exit(built.status ?? 1);

const playwright = await import(
  pathToFileURL("/tmp/pw/node_modules/playwright-core/index.js").href
).then((mod) => mod.default ?? mod);
const { chromium } = playwright;

const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--no-sandbox"],
});
const context = await browser.newContext();
await context.addInitScript(() => {
  localStorage.setItem("qss-intro", "seen");
});
const page = await context.newPage();

const audioDir = path.join(ROOT, "public/__cursor/assets/audio/en");
const textDir = path.join(ROOT, "tmp/read-aloud-text");
mkdirSync(audioDir, { recursive: true });
mkdirSync(textDir, { recursive: true });

const manifestPath = path.join(ROOT, "public/__cursor/assets/audio/manifest.json");
const manifest = ONLY.length
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : {};
for (const route of ROUTES) {
  const routeKey = ROUTE_KEYS[route];
  if (!routeKey) throw new Error(`No route key for ${route}`);
  if (ONLY.length && !ONLY.includes(routeKey) && !ONLY.includes(route)) continue;
  await page.goto(`${BASE}${route}`, { waitUntil: process.env.READ_ALOUD_WAIT || "networkidle" });
  await page.evaluate(() => {
    document.querySelectorAll(".walk-step").forEach((step) => {
      step.hidden = false;
      step.removeAttribute("aria-hidden");
      step.style.display = "block";
    });
  });
  await page.addScriptTag({ path: bundle });
  const spoken = await page.evaluate(
    ({ banner, reminder, home }) => {
      const lib = window.ReadAloudLib;
      const hidden = (node) => {
        if (!node || node.nodeType !== 1 || typeof getComputedStyle !== "function") return false;
        const style = getComputedStyle(node);
        return style.display === "none" || style.visibility === "hidden";
      };
      const segments = lib.collectPageReading(
        home ? document.querySelector(".safety-banner") : null,
        document.getElementById("main"),
        {
          addressPhrase: "your address",
          curiousLead: "For the curious:",
          locale: "en",
          skipNode: hidden,
        },
      );
      const planned = lib.withBannerSpeech(
        segments,
        { opening: home, closing: true },
        null,
        { text: lib.spokenSentence(reminder, "en") },
      );
      return planned.map((segment) => segment.text).join(" ");
    },
    { banner: BANNER, reminder: REMINDER, home: route === "/" },
  );
  if (!spoken || spoken.length < 40) throw new Error(`No spoken text for ${route}`);
  if (/https?:\/\//i.test(spoken)) throw new Error(`Raw URL left in ${route}`);
  writeFileSync(path.join(textDir, `en-${routeKey}.txt`), `${spoken}\n`);

  const raw = path.join(ROOT, "tmp", `${routeKey}.raw.mp3`);
  const dest = path.join(audioDir, `${routeKey}.mp3`);
  const textFile = path.join(textDir, `en-${routeKey}.txt`);
  const tts = spawnSync(
    "python3",
    ["-m", "edge_tts", "--voice", VOICE, `--rate=${RATE}`, "--file", textFile, "--write-media", raw],
    { stdio: "inherit" },
  );
  if (tts.status !== 0) process.exit(tts.status ?? 1);
  const encoded = spawnSync(
    "ffmpeg",
    ["-y", "-i", raw, "-ac", "1", "-ar", "24000", "-b:a", "64k", "-codec:a", "libmp3lame", dest],
    { stdio: "inherit" },
  );
  if (encoded.status !== 0) process.exit(encoded.status ?? 1);
  manifest[`en/${routeKey}`] = `/__cursor/assets/audio/en/${routeKey}.mp3`;
  console.log(`wrote ${routeKey} (${spoken.length} chars)`);
}

await browser.close();
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote English clips with ${VOICE}. Manifest now has ${Object.keys(manifest).length} entries.`);
