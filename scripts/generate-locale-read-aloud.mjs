#!/usr/bin/env node
/**
 * Records read-aloud clips for the seven non-English locales.
 *
 *   npm run build
 *   node scripts/generate-locale-read-aloud.mjs
 *
 * English clips are left as they are. Spoken text follows the reader:
 * the safety line on Home, the closing reminder on each page, and no raw URLs.
 */
import { spawn } from "node:child_process";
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

const LOCALES = {
  es: {
    voice: "es-MX-DaliaNeural",
    address: "tu dirección",
    curious: "Para quien tenga curiosidad:",
    reminder:
      "Un recordatorio: nunca te pediremos tu frase de recuperación (seed phrase) ni tu clave privada (private key), y nunca tenemos tu dinero.",
  },
  zh: {
    voice: "zh-CN-XiaoxiaoNeural",
    address: "你的地址",
    curious: "想多了解的人：",
    reminder: "提醒一下：我们永远不会向你要助记词（seed phrase）或私钥（private key），也从不替你保管资金。",
  },
  hi: {
    voice: "hi-IN-SwaraNeural",
    address: "आपका पता",
    curious: "जिन्हें और जानना हो:",
    reminder:
      "याद रखें: हम आपसे कभी आपका सीड फ्रेज़\u00a0(seed phrase) या आपकी प्राइवेट की\u00a0(private key) नहीं माँगेंगे। आपके पैसे हम अपने पास नहीं रखते।",
  },
  ar: {
    voice: "ar-SA-ZariyahNeural",
    address: "عنوانك",
    curious: "لمن يحب التفاصيل:",
    reminder:
      "تذكير: لن نطلب منك أبداً عبارة الاسترداد (seed phrase) ولا المفتاح الخاص (private key)، ولن نحتفظ بأموالك.",
  },
  pt: {
    voice: "pt-BR-FranciscaNeural",
    address: "seu endereço",
    curious: "Para quem tiver curiosidade:",
    reminder:
      "Um lembrete: nunca vamos pedir sua frase de recuperação (seed phrase) nem sua chave privada (private key), e o seu dinheiro não fica com a gente.",
  },
  fr: {
    voice: "fr-FR-DeniseNeural",
    address: "votre adresse",
    curious: "Pour les curieux\u00a0:",
    reminder:
      "Un rappel\u00a0: nous ne vous demanderons jamais votre phrase secrète de récupération\u00a0(seed phrase) ni votre clé privée\u00a0(private key), et nous ne détenons jamais vos fonds.",
  },
  ja: {
    voice: "ja-JP-NanamiNeural",
    address: "あなたのアドレス",
    curious: "くわしく知りたい人へ：",
    reminder:
      "念のためです。シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。あなたのお金を預かることもありません。",
  },
};

const RATE = process.env.READ_ALOUD_RATE || "-4%";
const BASE = process.env.READ_ALOUD_BASE || "http://127.0.0.1:4260";
const CONCURRENCY = Number(process.env.READ_ALOUD_CONCURRENCY || 4);

const bundle = path.join(ROOT, "tmp/read-aloud-lib.js");
mkdirSync(path.dirname(bundle), { recursive: true });
await run("npx", [
  "--yes",
  "esbuild",
  path.join(ROOT, "src/lib/readAloud.ts"),
  "--bundle",
  "--format=iife",
  "--global-name=ReadAloudLib",
  `--outfile=${bundle}`,
]);

const playwright = await import(
  pathToFileURL("/tmp/pw/node_modules/playwright-core/index.js").href
).then((mod) => mod.default ?? mod);
const browser = await playwright.chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  args: ["--no-sandbox"],
});
const context = await browser.newContext();
await context.addInitScript(() => {
  localStorage.setItem("qss-intro", "seen");
});
const page = await context.newPage();
const textDir = path.join(ROOT, "tmp/read-aloud-text");
mkdirSync(textDir, { recursive: true });

const jobs = [];
for (const [locale, copy] of Object.entries(LOCALES)) {
  for (const route of ROUTES) {
    const routeKey = ROUTE_KEYS[route];
    if (!routeKey) throw new Error(`No route key for ${route}`);
    if (ONLY.length && !ONLY.includes(routeKey) && !ONLY.includes(route)) continue;
    const url = `${BASE}/${locale}${route === "/" ? "/" : route}`;
    await page.goto(url, { waitUntil: process.env.READ_ALOUD_WAIT || "networkidle" });
    await page.evaluate(() => {
      document.querySelectorAll(".walk-step").forEach((step) => {
        step.hidden = false;
        step.removeAttribute("aria-hidden");
        step.style.display = "block";
      });
    });
    await page.addScriptTag({ path: bundle });
    const home = route === "/";
    const spoken = await page.evaluate(
      ({ locale, address, curious, reminder, home }) => {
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
            addressPhrase: address,
            curiousLead: curious,
            locale,
            skipNode: hidden,
          },
        );
        const planned = lib.withBannerSpeech(
          segments,
          { opening: home, closing: true },
          null,
          { text: lib.spokenSentence(reminder, locale) },
        );
        return planned.map((segment) => segment.text).join(" ");
      },
      { locale, address: copy.address, curious: copy.curious, reminder: copy.reminder, home },
    );
    if (!spoken || spoken.length < 20) throw new Error(`No spoken text for ${locale}${route}`);
    if (/https?:\/\//i.test(spoken)) throw new Error(`Raw URL left in ${locale}${route}`);
    if (home && !spoken.includes(copy.reminder.slice(0, 8)) && spoken.length < 40) {
      throw new Error(`Home text looks short for ${locale}`);
    }
    const textFile = path.join(textDir, `${locale}-${routeKey}.txt`);
    writeFileSync(textFile, `${spoken}\n`);
    jobs.push({ locale, routeKey, voice: copy.voice, textFile, home, spoken });
    console.log(`text ${locale}/${routeKey} (${spoken.length} chars)`);
  }
}
await browser.close();

for (const [locale, copy] of Object.entries(LOCALES)) {
  const home = jobs.find((job) => job.locale === locale && job.home);
  const banner = JSON.parse(readFileSync(path.join(ROOT, `src/i18n/messages/${locale}.json`), "utf8")).banner;
  if (home && !home.spoken.startsWith(banner.slice(0, 12))) {
    throw new Error(`${locale} home does not open with the safety line`);
  }
  for (const job of jobs.filter((item) => item.locale === locale && !item.home)) {
    if (job.spoken.startsWith(banner.slice(0, 12))) {
      throw new Error(`${locale}/${job.routeKey} repeats the opening safety line`);
    }
  }
}

await mapPool(jobs, CONCURRENCY, async (job) => {
  const audioDir = path.join(ROOT, "public/__cursor/assets/audio", job.locale);
  mkdirSync(audioDir, { recursive: true });
  const raw = path.join(ROOT, "tmp", `${job.locale}-${job.routeKey}.raw.mp3`);
  const dest = path.join(audioDir, `${job.routeKey}.mp3`);
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await run("python3", [
        "-m",
        "edge_tts",
        "--voice",
        job.voice,
        `--rate=${RATE}`,
        "--file",
        job.textFile,
        "--write-media",
        raw,
      ]);
      await run("ffmpeg", [
        "-y",
        "-loglevel",
        "error",
        "-i",
        raw,
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "64k",
        "-codec:a",
        "libmp3lame",
        dest,
      ]);
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      console.error(`retry ${job.locale}/${job.routeKey} attempt ${attempt}`);
    }
  }
  if (lastError) throw lastError;
  console.log(`wrote ${job.locale}/${job.routeKey}`);
});

const manifest = JSON.parse(readFileSync(path.join(ROOT, "public/__cursor/assets/audio/manifest.json"), "utf8"));
for (const job of jobs) {
  manifest[`${job.locale}/${job.routeKey}`] = `/__cursor/assets/audio/${job.locale}/${job.routeKey}.mp3`;
}
const ordered = {};
for (const locale of ["en", "es", "zh", "hi", "ar", "pt", "fr", "ja"]) {
  for (const route of ROUTES) {
    const key = `${locale}/${ROUTE_KEYS[route]}`;
    if (!manifest[key]) throw new Error(`Missing manifest entry ${key}`);
    ordered[key] = manifest[key];
  }
}
writeFileSync(path.join(ROOT, "public/__cursor/assets/audio/manifest.json"), `${JSON.stringify(ordered, null, 2)}\n`);
console.log(`Wrote ${jobs.length} clips for ${Object.keys(LOCALES).length} locales.`);

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (chunk) => {
      err += chunk;
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} failed: ${err.slice(-400)}`));
    });
  });
}

async function mapPool(items, limit, worker) {
  let index = 0;
  async function next() {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await worker(current);
    }
  }
  await Promise.all(Array.from({ length: limit }, () => next()));
}
