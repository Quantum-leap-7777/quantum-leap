/**
 * Fail verify when Next.js is not 15.5.29 or Home (`/`) First Load JS exceeds 116 kB.
 * Reads the captured `npm run build` log written by scripts/verify.mjs.
 * Uses the same parser as src/lib/firstLoadJs.test.ts.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  HOME_FIRST_LOAD_JS_LIMIT_KB,
  REQUIRED_NEXT_VERSION,
  parseHomeFirstLoadJs,
} from "./first-load-js.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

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

let home;
try {
  home = parseHomeFirstLoadJs(buildOutput);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

if (home.kilobytes > HOME_FIRST_LOAD_JS_LIMIT_KB) {
  console.error(
    `Home (\`/\`) First Load JS is ${home.raw}, which exceeds ${HOME_FIRST_LOAD_JS_LIMIT_KB} kB.`,
  );
  process.exit(1);
}

console.log(
  `Build guards passed: Next.js ${nextVersion}; Home (\`/\`) First Load JS ${home.raw} (limit ${HOME_FIRST_LOAD_JS_LIMIT_KB} kB).`,
);
