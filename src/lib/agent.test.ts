import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CHAIN_IDS,
  FRESH_VERDICT_LIMITATION,
  SAFETY_REMINDER,
  VERDICT_LABELS,
  getAddressFromQuery,
  resultToAgentJson,
} from "./agent";
import { DEFAULT_BASE_RPC_URL, DEFAULT_ETH_RPC_URL } from "./chains";
import {
  EIP_7702_CODE_BYTE_LENGTH,
  EIP_7702_PREFIX,
  type AccountKind,
  type CheckResult,
} from "./check";
import { SAMPLE_CHECKS } from "./samples";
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
      tool: "Quantum-Safe Switch",
      spec: "/agent-spec.json",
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

describe("agent documents stay consistent with the check", () => {
  const spec = JSON.parse(readPublic("agent-spec.json")) as {
    safety: { reminder: string };
    chains: { key: string; chainId: number; defaultRpcUrl: string }[];
    rpcMethods: string[];
    eip7702: { prefix: string; codeByteLength: number; classification: string };
    verdicts: { kind: AccountKind; label: string; limitation?: string }[];
    samples: { id: string; label: string; value: string; expectedKind: string }[];
    queryInterface: { parameter: string; pattern: string };
    resultJson: { fields: string[] };
  };

  it("publishes the same specification at both agent URLs", () => {
    expect(JSON.parse(readPublic(".well-known/agent.json"))).toEqual(spec);
  });

  it("matches chain ids, default RPCs, and the EIP-7702 rule", () => {
    expect(spec.chains.map((c) => [c.key, c.chainId])).toEqual([
      ["ethereum", CHAIN_IDS.ethereum],
      ["base", CHAIN_IDS.base],
    ]);
    expect(spec.chains.map((c) => c.defaultRpcUrl)).toEqual([
      DEFAULT_ETH_RPC_URL,
      DEFAULT_BASE_RPC_URL,
    ]);
    expect(spec.rpcMethods).toEqual([
      "eth_getTransactionCount",
      "eth_getCode",
    ]);
    expect(spec.eip7702.prefix).toBe(EIP_7702_PREFIX);
    expect(spec.eip7702.codeByteLength).toBe(EIP_7702_CODE_BYTE_LENGTH);
    expect(spec.eip7702.classification).toBe("exposed-eoa");
  });

  it("uses the codebase verdict kinds, labels, and sample addresses", () => {
    expect(spec.verdicts.map((v) => v.kind)).toEqual([
      "fresh",
      "exposed-eoa",
      "contract",
    ]);
    for (const verdict of spec.verdicts) {
      expect(verdict.label).toBe(VERDICT_LABELS[verdict.kind]);
    }
    const fresh = spec.verdicts.find((verdict) => verdict.kind === "fresh");
    expect(fresh?.limitation).toBe(FRESH_VERDICT_LIMITATION);
    expect(spec.safety.reminder).toBe(SAFETY_REMINDER);
    expect(spec.samples).toEqual(
      SAMPLE_CHECKS.map(({ id, label, value, expectedKind }) => ({
        id,
        label,
        value,
        expectedKind,
      })),
    );
    expect(spec.queryInterface.parameter).toBe("address");
    expect(spec.queryInterface.pattern).toBe("/?address=<address-or-ens>");
    expect(spec.resultJson.fields).toContain("verdict");
    expect(spec.resultJson.fields).toContain("safetyReminder");
  });

  it("indexes every route and the query interface in llms.txt", () => {
    const llms = readPublic("llms.txt");
    expect(llms).toMatch(/free, open-source, nonprofit/i);
    expect(llms).toMatch(/read-only/i);
    expect(llms).toMatch(/seed phrase/i);
    expect(llms).toMatch(/never holds funds/i);
    expect(llms).toMatch(/exposed does not mean broken/i);
    expect(llms).toMatch(/no urgent action is needed today/i);
    for (const route of ROUTES) {
      expect(llms).toContain(`](${route})`);
    }
    expect(llms).toContain("/?address=<addr-or-ens>");
    expect(llms).toContain("/llms-full.txt");
    expect(llms).toContain("Read this to me");
    expect(llms).toContain("speechSynthesis");
    expect(llms).toContain("qss-speech-rate");
    expect(llms).toContain("/agent-spec.json");
  });

  it("documents the algorithm, paths, and scam rules in llms-full.txt", () => {
    const full = readPublic("llms-full.txt");
    expect(full).toContain("eth_getTransactionCount");
    expect(full).toContain("eth_getCode");
    expect(full).toContain(EIP_7702_PREFIX);
    expect(full).toContain(String(EIP_7702_CODE_BYTE_LENGTH));
    expect(full).toContain("`fresh`");
    expect(full).toContain("`exposed-eoa`");
    expect(full).toContain("`contract`");
    for (const sample of SAMPLE_CHECKS) {
      expect(full).toContain(sample.value);
    }
    expect(full).toContain("Do it myself");
    expect(full).toContain("Walk me through it");
    expect(full).toContain("habits for the wait");
    expect(full.toLowerCase()).not.toContain("keep me safe");
    expect(full).toContain("Bring someone I trust");
    expect(full).toContain("I run an organization");
    expect(full).toContain("https://base.org");
    expect(full).toContain("https://ethereum.org");
    expect(full).toContain("https://safe.global");
    expect(full).toContain("fips/203/final");
    expect(full).toContain("fips/204/final");
    expect(full).toContain("fips/205/final");
    expect(full).toContain("secp256r1");
    expect(full).toContain("CREATE2");
    expect(full).toContain("SLH-DSA-128");
    expect(full).toContain("/faq/");
    expect(full).toContain(
      "https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356",
    );
    expect(full).toContain("https://github.com/coinbase/smart-wallet");
    expect(full).toContain(
      "https://www.ledger.com/blog-preparing-post-quantum-cryptography",
    );
    expect(full).toContain(
      "https://trezor.io/guides/trezor-devices/trezor-fundamentals/what-does-quantum-ready-mean",
    );
    expect(full).toContain("https://eips.ethereum.org/EIPS/eip-2612");
    expect(full).toContain("https://developers.uniswap.org/docs/protocols/permit2/overview");
    expect(full).not.toContain("email sign-up");
    expect(full).not.toContain("everyday address for spending");
    expect(full).toContain("https://ethereum.org/developers/docs/accounts/");
    expect(full).toContain("ecrecover");
    expect(full).toContain("only looks at Ethereum and Base");
  });
});

describe("robots.txt and sitemap.xml", () => {
  it("allows every crawler and points at the sitemap and llms.txt", () => {
    const robots = readPublic("robots.txt");
    expect(robots).toMatch(/User-agent:\s*\*/);
    expect(robots).toMatch(/Allow:\s*\//);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(robots).toContain("/llms.txt");
    expect(robots).toContain(DEFAULT_SITE_URL);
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
  });

  it("lists every route, with hreflang, in the agent spec", () => {
    const full = JSON.parse(readPublic("agent-spec.json")) as {
      pages: { path: string; hreflang: { hrefLang: string; href: string }[] }[];
    };
    expect(full.pages.map((page) => page.path).sort()).toEqual([...ROUTES].sort());
    const home = full.pages.find((page) => page.path === "/");
    expect(home?.hreflang.find((item) => item.hrefLang === "en")?.href).toBe("/");
    expect(home?.hreflang.find((item) => item.hrefLang === "ar")?.href).toBe("/ar/");
    const qa = full.pages.find((page) => page.path === "/qa/");
    expect(qa?.hreflang.find((item) => item.hrefLang === "ja")?.href).toBe("/ja/qa/");
    expect(qa?.hreflang.find((item) => item.hrefLang === "x-default")?.href).toBe("/qa/");
  });
});
