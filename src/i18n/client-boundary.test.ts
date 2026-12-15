import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".ts") || name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

describe("message catalogs stay off the shared client bundle", () => {
  it("does not import the catalog barrel from a client component", () => {
    const root = path.resolve("src");
    const offenders = walk(root).filter((file) => {
      const text = readFileSync(file, "utf8");
      const client = text.startsWith('"use client"') || text.startsWith("'use client'");
      if (!client) return false;
      return text.includes('from "@/i18n/messages"') || text.includes("from '@/i18n/messages'");
    });
    expect(offenders).toEqual([]);
  });
});
