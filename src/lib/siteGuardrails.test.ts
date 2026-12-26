import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { en } from "../i18n/messages/en";
import { MESSAGES } from "../i18n/messages";
import { sameMessageShape } from "../i18n/shape";

const ROOT = path.resolve(__dirname, "../..");

/**
 * Wallet-connect and analytics packages that must not land in package.json.
 * `viem` stays allowed: this app already uses it for read-only JSON-RPC and ENS,
 * not for connecting a wallet.
 */
const FORBIDDEN_PACKAGES = [
  "wagmi",
  "ethers",
  "rainbowkit",
  "@rainbow-me/rainbowkit",
  "walletconnect",
  "@walletconnect/ethereum-provider",
  "@web3modal/wagmi",
  "web3modal",
  "web3",
  "@coinbase/wallet-sdk",
  "@next/third-parties",
  "posthog-js",
  "posthog",
  "mixpanel",
  "mixpanel-browser",
  "@segment/analytics-next",
  "analytics-node",
  "@segment/analytics-node",
  "google-analytics",
  "react-ga",
  "react-ga4",
  "@vercel/analytics",
  "@vercel/speed-insights",
  "plausible-tracker",
  "umami",
  "@hotjar/browser",
  "hotjar",
  "react-gtm-module",
  "@sentry/nextjs",
  "@sentry/react",
] as const;

const FORBIDDEN_PREFIXES = [
  "@walletconnect/",
  "@web3modal/",
  "@rainbow-me/",
  "@ethersproject/",
  "@privy-io/",
  "@reown/",
  "@amplitude/",
  "@segment/",
  "@sentry/",
  "posthog-",
] as const;

/** Tobyworld token contract that must not appear in site copy or components. */
const TOBYWORLD_CONTRACT = /0xb8d98a102b0079b69ffbc760c8d857a31653e56e/i;

const SITE_COPY_ROOTS = [
  "src/views",
  "src/components",
  "src/i18n/messages",
  "src/app",
  "src/lib",
  "src/data",
  "public/.well-known",
  "public/llms.txt",
  "public/llms-full.txt",
  "public/agent-spec.json",
];

function packageEntries(pkg: Record<string, unknown>): Array<[string, string]> {
  const bags = [
    pkg.dependencies,
    pkg.devDependencies,
    pkg.optionalDependencies,
    pkg.peerDependencies,
    pkg.overrides,
  ];
  return bags.flatMap((bag) => {
    if (!bag || typeof bag !== "object") return [];
    return Object.entries(bag as Record<string, unknown>).flatMap(([name, spec]) =>
      typeof spec === "string" ? [[name, spec] as [string, string]] : [],
    );
  });
}

function isForbiddenPackage(name: string): boolean {
  const lower = name.toLowerCase();
  if (FORBIDDEN_PACKAGES.some((item) => item.toLowerCase() === lower)) return true;
  return FORBIDDEN_PREFIXES.some(
    (prefix) => lower === prefix.slice(0, -1) || lower.startsWith(prefix),
  );
}

/** Resolve `npm:wagmi@2` or `npm:@privy-io/react-auth@1` to the target package name. */
function packageNameFromNpmAlias(spec: string): string | null {
  if (!spec.startsWith("npm:")) return null;
  const rest = spec.slice(4);
  if (rest.startsWith("@")) {
    const slash = rest.indexOf("/");
    if (slash < 0) return rest;
    const versionAt = rest.indexOf("@", slash);
    return versionAt < 0 ? rest : rest.slice(0, versionAt);
  }
  const versionAt = rest.indexOf("@");
  return versionAt < 0 ? rest : rest.slice(0, versionAt);
}

function isForbiddenEntry(name: string, spec: string): boolean {
  if (isForbiddenPackage(name)) return true;
  const aliased = packageNameFromNpmAlias(spec);
  return aliased !== null && isForbiddenPackage(aliased);
}

function walkFiles(target: string): string[] {
  const absolute = path.join(ROOT, target);
  const stats = statSync(absolute);
  if (stats.isFile()) return [absolute];
  const out: string[] = [];
  for (const entry of readdirSync(absolute)) {
    if (entry.endsWith(".test.ts") || entry.endsWith(".test.tsx")) continue;
    out.push(...walkFiles(path.join(target, entry)));
  }
  return out;
}

describe("static guardrail and privacy checks", () => {
  it("keeps wallet-connect and analytics packages out of package.json", () => {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")) as Record<
      string,
      unknown
    >;
    const entries = packageEntries(pkg);
    const blocked = entries.filter(([name, spec]) => isForbiddenEntry(name, spec));
    expect(blocked).toEqual([]);
    expect(entries.map(([name]) => name)).toContain("viem");
    expect(isForbiddenPackage("wagmi")).toBe(true);
    expect(isForbiddenPackage("@walletconnect/sign-client")).toBe(true);
    expect(isForbiddenPackage("posthog-js")).toBe(true);
    expect(isForbiddenPackage("@privy-io/react-auth")).toBe(true);
    expect(isForbiddenPackage("@coinbase/wallet-sdk")).toBe(true);
    expect(isForbiddenPackage("@reown/appkit")).toBe(true);
    expect(isForbiddenPackage("@amplitude/analytics-browser")).toBe(true);
    expect(isForbiddenPackage("@next/third-parties")).toBe(true);
    expect(isForbiddenPackage("viem")).toBe(false);
    expect(isForbiddenEntry("safe-rpc", "npm:wagmi@2.14.0")).toBe(true);
    expect(isForbiddenEntry("metrics", "npm:@amplitude/analytics-browser@2.0.0")).toBe(true);
    expect(isForbiddenEntry("safe-rpc", "npm:viem@2.38.0")).toBe(false);
  });

  it("keeps all 8 locales key-complete against English", () => {
    expect([...LOCALES]).toEqual(["en", "es", "zh", "hi", "ar", "pt", "fr", "ja"]);
    for (const locale of LOCALES) {
      expect(sameMessageShape(en, MESSAGES[locale]), locale).toEqual([]);
    }
  });

  it("keeps Tobyworld contract addresses out of site copy, lib, data, and public metadata", () => {
    const hits: string[] = [];
    for (const root of SITE_COPY_ROOTS) {
      for (const file of walkFiles(root)) {
        const text = readFileSync(file, "utf8");
        if (TOBYWORLD_CONTRACT.test(text) || text.includes("TOBY_CONTRACT")) {
          hits.push(path.relative(ROOT, file));
        }
      }
    }
    expect(hits).toEqual([]);
  });
});
