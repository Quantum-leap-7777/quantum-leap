import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_RPC_HOST, ETH_RPC_HOST } from "./rpcHosts";
import { LOCALES, type Locale } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";

const headers = readFileSync(new URL("../../docs/examples/_headers", import.meta.url), "utf8");
const checklist = readFileSync(new URL("../../docs/LAUNCH-CHECKLIST.md", import.meta.url), "utf8");

function policyLine(): string {
  const line = headers
    .split("\n")
    .find((item) => item.includes("Content-Security-Policy:"));
  expect(line, "CSP line").toBeTruthy();
  return line ?? "";
}

describe("host security headers", () => {
  it("allows the quick check to call only the two public services, plus this site", () => {
    const policy = policyLine();
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain(
      `connect-src 'self' https://${ETH_RPC_HOST} https://${BASE_RPC_HOST}`,
    );
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("frame-src 'none'");
    expect(policy).not.toMatch(/https:\/\/(?!ethereum-rpc\.publicnode\.com|mainnet\.base\.org)/);
  });

  it("sets the other host headers and explains why script hashes will not work", () => {
    expect(headers).toContain("X-Content-Type-Options: nosniff");
    expect(headers).toContain("Referrer-Policy: no-referrer");
    expect(headers).toContain("Permissions-Policy:");
    expect(headers).toContain("camera=()");
    expect(headers).toContain("microphone=()");
    expect(headers).toContain("geolocation=()");
    expect(headers).toContain("payment=()");
    expect(headers).toContain("X-Frame-Options: DENY");
    expect(headers).toContain("'unsafe-inline'");
    expect(headers).toContain("style-src 'self'");
    expect(headers).not.toContain("'unsafe-eval'");
    expect(checklist).toMatch(/unsafe-inline/);
    expect(checklist).toMatch(/nonce/i);
    expect(checklist).toMatch(/hash/i);
    expect(checklist).toContain("docs/examples/_headers");
    expect(checklist).toContain("https://quantum-safe-switch.example");
  });

  it("is an example only, not a header the static export would apply", () => {
    const config = readFileSync(new URL("../../next.config.mjs", import.meta.url), "utf8");
    expect(config).not.toContain("Content-Security-Policy");
    expect(config).not.toContain("headers(");
    expect(existsSync("public/_headers")).toBe(false);
    expect(existsSync("docs/examples/_headers")).toBe(true);
  });
});

describe("the MIT license link", () => {
  it("points every locale at the license page on this site", () => {
    const license = readFileSync(new URL("../../LICENSE", import.meta.url), "utf8");
    expect(license).toContain("MIT License");
    expect(license).toContain("Quantum-Safe Switch contributors");
    const page = readFileSync(new URL("../app/(en)/license/page.tsx", import.meta.url), "utf8");
    expect(page).toContain('path.join(process.cwd(), "LICENSE")');

    for (const locale of LOCALES) {
      const messages = MESSAGES[locale as Locale];
      expect(messages.footer.legal, locale).toContain("](/license/)");
      expect(messages.footer.legal, locale).not.toContain("origin.cursor.com");
      const about = JSON.stringify(messages.about);
      expect(about, locale).toContain("](/license/)");
      expect(about, locale).not.toContain("origin.cursor.com");
      expect(about, locale).not.toContain("/blob/");
    }
  });
});
