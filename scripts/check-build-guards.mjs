/**
 * Fail verify when Next.js is not 15.5.29 or Home (`/`) First Load JS exceeds 116 kB.
 * Reads the captured `npm run build` log written by scripts/verify.mjs.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const HOME_FIRST_LOAD_JS_LIMIT_KB = 116;
const REQUIRED_NEXT_VERSION = "15.5.29";
const HOME_ROUTE_LINE = /[○●]\s+\/\s{2,}/;
const SIZE_TOKEN = /(\d+(?:\.\d+)?)\s*(B|kB)\b/g;

function sizeToKilobytes(value, unit) {
  if (unit === "B") return value / 1024;
  if (unit === "kB") return value;
  throw new Error(`Unsupported Next.js size unit: ${unit}`);
}

function parseHomeFirstLoadJs(buildOutput) {
  const line = buildOutput.split(/\r?\n/).find((entry) => HOME_ROUTE_LINE.test(entry));
  if (!line) {
    throw new Error("Could not find Home (`/`) First Load JS in the Next.js build output.");
  }
  const sizes = [...line.matchAll(SIZE_TOKEN)];
  const firstLoad = sizes.at(-1);
  if (!firstLoad) {
    throw new Error(`Could not parse Home (/) First Load JS from: ${line}`);
  }
  return {
    raw: `${firstLoad[1]} ${firstLoad[2]}`,
    kilobytes: sizeToKilobytes(Number(firstLoad[1]), firstLoad[2]),
  };
}

const nextVersion = require(join(ROOT, "node_modules/next/package.json")).version;
if (nextVersion !== REQUIRED_NEXT_VERSION) {
  console.error(
    `Next.js must stay at ${REQUIRED_NEXT_VERSION}; found ${nextVersion}.`,
  );
  process.exit(1);
}

const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
const lockedNext = lock.packages?.["node_modules/next"]?.version;
if (lockedNext !== REQUIRED_NEXT_VERSION) {
  console.error(
    `package-lock.json must keep Next.js at ${REQUIRED_NEXT_VERSION}; found ${lockedNext}.`,
  );
  process.exit(1);
}

const logPath = process.argv[2] || join(ROOT, ".next/verify-build.log");
const buildOutput = readFileSync(logPath, "utf8");
const home = parseHomeFirstLoadJs(buildOutput);

if (home.kilobytes > HOME_FIRST_LOAD_JS_LIMIT_KB) {
  console.error(
    `Home (\`/\`) First Load JS is ${home.raw}, which exceeds ${HOME_FIRST_LOAD_JS_LIMIT_KB} kB.`,
  );
  process.exit(1);
}

console.log(
  `Build guards passed: Next.js ${nextVersion}; Home (\`/\`) First Load JS ${home.raw} (limit ${HOME_FIRST_LOAD_JS_LIMIT_KB} kB).`,
);
