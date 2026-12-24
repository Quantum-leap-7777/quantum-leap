import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CHAIN_IDS,
  SAFETY_REMINDER,
  VERDICT_LABELS,
  getAddressFromQuery,
  resultToAgentJson,
} from "./agent";
import { type CheckResult } from "./check";
import { DEFAULT_SITE_URL, ROUTES, SITE_URL } from "./site";

function readPublic(name: string): string {
  return readFileSync(new URL(`../../public/${name}`, import.meta.url), "utf8");
}

const FRESH = "0x000000000000000000000000000000000000dEaD" as const;

function result(overall: CheckResult["overall"]): CheckResult {
  return {
    address: FRESH,
    overall,
    chains: [
      {
        chain: "ethereum",
        ok: true,
        nonce: overall === "fresh" ? 0 : 4,
        hasCode: overall === "contract",
        isDelegatedEoa: false,
        kind: overall === "unknown" ? "fresh" : overall,
      },
      {
        chain: "base",
        ok: false,
        error: "rpc unreachable",
      },
    ],
  };
}

describe("getAddressFromQuery", () => {
  it("reads an ENS name or address from the search string", () => {
    expect(getAddressFromQuery("?address=vitalik.eth")).toBe("vitalik.eth");
    expect(getAddressFromQuery("address=vitalik.eth")).toBe("vitalik.eth");
    expect(getAddressFromQuery(`?address=${FRESH}&utm=agent`)).toBe(FRESH);
  });

  it("trims and decodes the value", () => {
    expect(getAddressFromQuery("?address=%20vitalik.eth%20")).toBe("vitalik.eth");
  });

  it("returns null when the parameter is missing or blank", () => {
    expect(getAddressFromQuery("")).toBeNull();
    expect(getAddressFromQuery("?q=1")).toBeNull();
    expect(getAddressFromQuery("?address=")).toBeNull();
    expect(getAddressFromQuery("?address=%20%20")).toBeNull();
  });
});

describe("resultToAgentJson", () => {
  const now = new Date("2026-12-13T00:00:00.000Z");

  it("serializes a fresh result with a failed chain left explicit", () => {
    const json = resultToAgentJson(result("fresh"), {
      input: `  ${FRESH}  `.trim(),
      now,
    });
    expect(json).toEqual({
      tool: "Quantum leap",
      input: FRESH,
      ensName: null,
      resolvedAddress: FRESH,
      verdict: "fresh",
      verdictLabel: VERDICT_LABELS.fresh,
      chains: [
        {
          chain: "ethereum",
          chainId: 1,
          ok: true,
          nonce: 0,
          hasCode: false,
          isDelegatedEoa: false,
          kind: "fresh",
          error: null,
        },
        {
          chain: "base",
          chainId: 8453,
          ok: false,
          nonce: null,
          hasCode: null,
          isDelegatedEoa: null,
          kind: null,
          error: "rpc unreachable",
        },
      ],
      checkedAt: "2026-12-13T00:00:00.000Z",
      safetyReminder: SAFETY_REMINDER,
    });
  });

  it("records an ENS name and the contract verdict", () => {
    const json = resultToAgentJson(result("contract"), {
      input: "vitalik.eth",
      ensName: "vitalik.eth",
      now,
    });
    expect(json.ensName).toBe("vitalik.eth");
    expect(json.verdict).toBe("contract");
    expect(json.verdictLabel).toBe(VERDICT_LABELS.contract);
    expect(json.chains[0]?.chainId).toBe(CHAIN_IDS.ethereum);
  });

  it("labels an unknown verdict when every chain failed", () => {
    const json = resultToAgentJson(
      { address: FRESH, overall: "unknown", chains: [] },
      { input: FRESH, now },
    );
    expect(json.verdict).toBe("unknown");
    expect(json.verdictLabel).toMatch(/every chain lookup failed/);
  });
});

describe("robots.txt and sitemap.xml", () => {
  it("allows every crawler and points at the sitemap", () => {
    const robots = readPublic("robots.txt");
    expect(robots).toMatch(/User-agent:\s*\*/);
    expect(robots).toMatch(/Allow:\s*\//);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(robots).toContain(DEFAULT_SITE_URL);
    expect(robots).not.toContain("/llms.txt");
    expect(robots).not.toContain("/llms-full.txt");
    expect(robots).not.toContain("/agent-spec.json");
  });

  it("lists every static route under the configured site URL", () => {
    const sitemap = readPublic("sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    for (const route of ROUTES) {
      expect(sitemap).toContain(`<loc>${SITE_URL}${route}</loc>`);
    }
    const locs = sitemap.match(/<loc>/g) ?? [];
    expect(locs).toHaveLength(ROUTES.length);
    expect(sitemap).toContain('hreflang="x-default"');
    expect(sitemap).toContain('hreflang="ar"');
    expect(sitemap).toContain('hreflang="zh-Hans"');
    expect(sitemap).toContain('hreflang="pt-BR"');
    expect(sitemap).toContain(`${SITE_URL}/es/faq/`);
    expect(sitemap).toContain(`${SITE_URL}/qa/`);
    expect(sitemap).toContain(`${SITE_URL}/es/qa/`);
    expect(sitemap).toContain(`${SITE_URL}/ar/qa/`);
    expect(sitemap).toContain(`${SITE_URL}/guardrails/`);
    expect(sitemap).toContain(`${SITE_URL}/field-guide/`);
  });
});
