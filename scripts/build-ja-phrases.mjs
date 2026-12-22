/**
 * Bundle the Japanese phrase-break script into public/ so Japanese pages can
 * load it without adding it to the Next.js client bundle.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const result = spawnSync(
  "npx",
  [
    "--yes",
    "esbuild",
    path.join(root, "scripts/ja-phrases-client.js"),
    "--bundle",
    "--format=iife",
    "--platform=browser",
    "--target=es2018",
    `--outfile=${path.join(root, "public/ja-phrases.js")}`,
  ],
  { stdio: "inherit" },
);
if (result.status !== 0) process.exit(result.status ?? 1);
