import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

describe("calm post-publish error recovery", () => {
  const errorPage = source("../app/error.tsx");
  const globalError = source("../app/global-error.tsx");
  const helper = source("./staleAssetError.ts");
  const boot = source("./staleAssetBoot.ts");
  const layout = source("../app/layout.tsx");

  it("adds client error boundaries instead of the raw Next.js screen", () => {
    expect(errorPage.startsWith('"use client"')).toBe(true);
    expect(globalError.startsWith('"use client"')).toBe(true);
    expect(globalError).toContain("<html");
    expect(globalError).toContain("<body");
    for (const card of [errorPage, globalError]) {
      expect(card).toContain("Refresh page");
      expect(card).toContain('href="/"');
      expect(card).toContain("Back to Home");
      expect(card).toContain("This page needs a refresh.");
      expect(card).not.toContain("Application error");
      expect(card.toLowerCase()).not.toMatch(/\bsafe\b/);
      expect(card).not.toContain("fetch(");
      expect(card).not.toContain("{error.digest}");
      expect(card).not.toContain("error.message");
    }
  });

  it("reloads once for a stale chunk and guards the loop in sessionStorage", () => {
    expect(errorPage).toContain("reloadOnceForStaleAsset");
    expect(globalError).toContain("reloadOnceForStaleAsset");
    expect(helper).toContain("sessionStorage");
    expect(helper).toContain("try {");
    expect(helper).toContain("ChunkLoadError");
    expect(helper).toContain("Loading chunk");
    expect(helper).toContain("Loading CSS chunk");
    expect(helper).toContain("Failed to fetch dynamically imported module");
    expect(helper).toContain("Importing a module script failed");
    expect(helper).toContain(STALE_KEY);
    expect(boot).toContain("Loading CSS chunk");
    expect(layout).toContain("staleAssetBootScript");
    expect(globalError).toContain("staleAssetBootScript");
    expect(errorPage).not.toContain("staleAssetBootScript");
  });
});

const STALE_KEY = "ql-stale-asset-reload";
