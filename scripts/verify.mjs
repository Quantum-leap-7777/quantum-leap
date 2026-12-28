/**
 * Reusable verification suite for local runs and CI.
 * Runs tests, typecheck, and the production build, then checks Next.js
 * stays at 15.5.29 and Home (`/`) First Load JS stays within 116 kB.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BUILD_LOG = join(ROOT, ".next/verify-build.log");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
    ...options,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
  return result;
}

run("npm", ["test"]);
run("npm", ["run", "typecheck"]);

const build = spawnSync("npm", ["run", "build"], {
  cwd: ROOT,
  encoding: "utf8",
  env: process.env,
});
if (build.stdout) process.stdout.write(build.stdout);
if (build.stderr) process.stderr.write(build.stderr);
if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

mkdirSync(join(ROOT, ".next"), { recursive: true });
writeFileSync(BUILD_LOG, `${build.stdout ?? ""}${build.stderr ?? ""}`);
run("node", ["scripts/check-build-guards.mjs", BUILD_LOG]);
run("node", ["scripts/check-plain-metadata.mjs", "out"]);
