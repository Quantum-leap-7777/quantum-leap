#!/usr/bin/env node
/**
 * Records welcome-slide clips, mini-guide clips, and walk-through step cues.
 *
 *   node scripts/generate-step-read-aloud.mjs
 *
 * Needs out/, a static server, edge-tts, and ffmpeg. Walk clips are rebuilt
 * from the saved spoken text so the cue times match the file that ships.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const BASE = process.env.READ_ALOUD_BASE || "http://127.0.0.1:4260";
const RATE = process.env.READ_ALOUD_RATE || "-4%";
const VOICES = {
  en: "en-US-AvaMultilingualNeural",
  es: "es-MX-DaliaNeural",
  zh: "zh-CN-XiaoxiaoNeural",
  hi: "hi-IN-SwaraNeural",
  ar: "ar-SA-ZariyahNeural",
  pt: "pt-BR-FranciscaNeural",
  fr: "fr-FR-DeniseNeural",
  ja: "ja-JP-NanamiNeural",
};
const STEP_MARK = {
  en: (n) => `Step ${n} of 7`,
  es: (n) => `Paso ${n} de 7`,
  zh: (n) => `步骤 ${n} 共 7`,
  hi: (n) => `कदम ${n} में से 7`,
  ar: (n) => `خطوة ${n} من 7`,
  pt: (n) => `Passo ${n} de 7`,
  fr: (n) => `Étape ${n} sur 7`,
  ja: (n) => `ステップ ${n} ／ 7`,
};

const playwright = await import(pathToFileURL("/tmp/pw/node_modules/playwright-core/index.js").href).then(
  (mod) => mod.default ?? mod,
);
const { chromium } = playwright;
const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--no-sandbox"],
});

const jobs = [];
for (const locale of Object.keys(VOICES)) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${BASE}${prefix}/`, { waitUntil: "networkidle" });
  const slides = await page.locator(".welcome-slide").evaluateAll((nodes) =>
    nodes.map((node) => {
      const title = node.querySelector("h1")?.textContent?.trim() ?? "";
      const body = [...node.querySelectorAll("p")].map((p) => p.textContent?.trim() ?? "").filter(Boolean);
      return [title, ...body].join(" ");
    }),
  );
  if (slides.length !== 5 || slides.some((text) => text.length < 20)) {
    throw new Error(`Intro text missing for ${locale}`);
  }
  slides.forEach((text, index) => {
    jobs.push({ locale, name: `intro-${index + 1}`, text });
  });

  await context.addInitScript(() => localStorage.setItem("qss-intro", "seen"));
  const home = await context.newPage();
  await home.goto(`${BASE}${prefix}/`, { waitUntil: "networkidle" });
  await home.locator(".mini-guide-toggle").click();
  const steps = [];
  for (let step = 0; step < 3; step += 1) {
    const text = await home.locator(".mini-guide-panel").evaluate((panel) => {
      const title = panel.querySelector("h3")?.textContent?.trim() ?? "";
      const body = panel.querySelector("p:not(.mini-guide-progress)")?.textContent?.trim() ?? "";
      return `${title} ${body}`.trim();
    });
    if (text.length < 20) throw new Error(`Mini-guide text missing for ${locale} step ${step + 1}`);
    steps.push(text);
    if (step < 2) await home.locator(".mini-guide-panel .walk-next").click();
  }
  steps.forEach((text, index) => {
    jobs.push({ locale, name: `mini-${index + 1}`, text });
  });
  await context.close();
}
await browser.close();

const textDir = path.join(ROOT, "tmp/read-aloud-text");
mkdirSync(textDir, { recursive: true });
mkdirSync(path.join(ROOT, "tmp"), { recursive: true });

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} ${code}`))));
  });
}

async function record(locale, name, text, subtitles) {
  const textFile = path.join(textDir, `${locale}-${name}.txt`);
  writeFileSync(textFile, `${text}\n`);
  const raw = path.join(ROOT, "tmp", `${locale}-${name}.raw.mp3`);
  const destDir = path.join(ROOT, "public/__cursor/assets/audio", locale);
  mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, `${name}.mp3`);
  const args = ["-m", "edge_tts", "--voice", VOICES[locale], `--rate=${RATE}`, "--file", textFile, "--write-media", raw];
  if (subtitles) args.push("--write-subtitles", subtitles);
  await run("python3", args);
  const encoded = spawnSync(
    "ffmpeg",
    ["-y", "-i", raw, "-ac", "1", "-ar", "24000", "-b:a", "64k", "-codec:a", "libmp3lame", dest],
    { stdio: "inherit" },
  );
  if (encoded.status !== 0) throw new Error(`ffmpeg failed for ${locale}/${name}`);
  console.log(`wrote ${locale}/${name}`);
}

async function pool(items, limit, worker) {
  let index = 0;
  async function next() {
    const current = index;
    index += 1;
    if (current >= items.length) return;
    await worker(items[current]);
    await next();
  }
  await Promise.all(Array.from({ length: limit }, () => next()));
}

await pool(jobs, 3, (job) => record(job.locale, job.name, job.text, null));

function parseVtt(source) {
  const cues = [];
  const blocks = source.replace(/\r/g, "").split("\n\n");
  for (const block of blocks) {
    const lines = block.split("\n").filter(Boolean);
    const time = lines.find((line) => line.includes("-->"));
    if (!time) continue;
    const start = time.split("-->")[0].trim();
    const text = lines.slice(lines.indexOf(time) + 1).join(" ").trim();
    cues.push({ start: stamp(start), text });
  }
  return cues;
}

function stamp(value) {
  const parts = value.replace(",", ".").split(":");
  const seconds = Number(parts.pop());
  const minutes = Number(parts.pop() ?? 0);
  const hours = Number(parts.pop() ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

function cueAt(cues, marker) {
  let text = "";
  const spans = [];
  for (const cue of cues) {
    spans.push({ at: text.length, start: cue.start });
    text += `${cue.text} `;
  }
  const found = text.indexOf(marker);
  if (found < 0) throw new Error(`Missing cue marker: ${marker}`);
  let start = 0;
  for (const span of spans) {
    if (span.at <= found) start = span.start;
  }
  return start;
}

const cues = {};
for (const locale of Object.keys(VOICES)) {
  const spoken = readFileSync(path.join(textDir, `${locale}-paths-walk-me-through.txt`), "utf8").trim();
  const vtt = path.join(ROOT, "tmp", `${locale}-walk.vtt`);
  await record(locale, "paths-walk-me-through", spoken, vtt);
  const parsed = parseVtt(readFileSync(vtt, "utf8"));
  const times = [0];
  for (let step = 2; step <= 7; step += 1) {
    const at = cueAt(parsed, STEP_MARK[locale](step));
    if (!(at > times[times.length - 1])) throw new Error(`Cue out of order for ${locale} step ${step}`);
    times.push(Number(at.toFixed(3)));
  }
  cues[locale] = times;
  console.log(`cues ${locale} ${times.join(", ")}`);
}

const cueFile = `/**
 * Start time, in seconds, of each walk-through step inside that locale's clip.
 * Step 1 starts at 0 so the page title is included. Later steps jump to their heading.
 * Filled by scripts/generate-step-read-aloud.mjs.
 */
export const WALK_CUES: Record<string, readonly number[]> = ${JSON.stringify(cues, null, 2)};

/** Seconds to seek before reading this walk step. Null means the cue is missing. */
export function walkCueStart(locale: string, step: number): number | null {
  if (!Number.isInteger(step) || step < 1) return null;
  if (step === 1) return 0;
  const cues = WALK_CUES[locale];
  const at = cues?.[step - 1];
  return typeof at === "number" && Number.isFinite(at) && at > 0 ? at : null;
}
`;
writeFileSync(path.join(ROOT, "src/lib/walkCues.ts"), cueFile);
console.log("wrote walk cues");
