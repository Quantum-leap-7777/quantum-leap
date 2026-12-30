import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getAddress } from "viem";
import {
  checkAddress,
  classifyAccount,
  combineOverall,
  isEip7702Designator,
  parseInput,
  type ChainReader,
  type ChainStatus,
} from "./check";

/**
 * All RPC traffic is mocked: each stub reader returns a fixed nonce and code
 * for the chain it represents. The addresses are real, well-known examples so
 * the expected classifications match what the live app reports, but no
 * network call happens in these tests.
 */

const VITALIK = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" as const; // vitalik.eth — very active EOA on both chains
const GNOSIS_DAO_SAFE = "0x849D52316331967b6fF1198e5E32A0eB168D039d" as const; // Gnosis DAO treasury — a Safe on Ethereum mainnet
const BURN_ADDRESS = "0x000000000000000000000000000000000000dEaD" as const; // receives tokens but has never sent a transaction
const BASE_ONLY_USER = "0x1111111111111111111111111111111111111111" as const; // example: active on Base, untouched on Ethereum
const DELEGATED_EOA = "0x2222222222222222222222222222222222222222" as const; // example: EIP-7702 delegated EOA

// A plausible-looking Safe proxy bytecode stub (truncated; content irrelevant).
const PROXY_CODE = "0x608060405273ffffffffffffffffffffffffffffffffffff" as const;
// EIP-7702 designator: 0xef0100 + 20-byte implementation address = 23 bytes.
const DESIGNATOR_7702 = ("0xef0100" + "11".repeat(20)) as `0x${string}`;

function stubReader(
  responses: Record<string, { nonce: number; code?: `0x${string}` }>,
): ChainReader {
  return {
    async getTransactionCount({ address }) {
      return responses[address.toLowerCase()]?.nonce ?? 0;
    },
    async getCode({ address }) {
      return responses[address.toLowerCase()]?.code;
    },
  };
}

function failingReader(message = "rpc unreachable"): ChainReader {
  return {
    async getTransactionCount() {
      throw new Error(message);
    },
    async getCode() {
      throw new Error(message);
    },
  };
}

describe("classifyAccount", () => {
  it("marks a zero-nonce, codeless account as fresh", () => {
    expect(classifyAccount(0, undefined).kind).toBe("fresh");
    expect(classifyAccount(0, "0x").kind).toBe("fresh");
  });

  it("marks a positive-nonce, codeless account as an exposed EOA", () => {
    expect(classifyAccount(1, undefined).kind).toBe("exposed-eoa");
    expect(classifyAccount(1500, "0x").kind).toBe("exposed-eoa");
  });

  it("marks an account with contract code as a contract", () => {
    const result = classifyAccount(1, PROXY_CODE);
    expect(result.kind).toBe("contract");
    expect(result.hasCode).toBe(true);
    expect(result.isDelegatedEoa).toBe(false);
  });

  it("treats an EIP-7702 designator as an exposed EOA, even at nonce 0", () => {
    const result = classifyAccount(0, DESIGNATOR_7702);
    expect(result.kind).toBe("exposed-eoa");
    expect(result.isDelegatedEoa).toBe(true);
  });
});

describe("isEip7702Designator", () => {
  it("accepts a 23-byte 0xef0100-prefixed code", () => {
    expect(isEip7702Designator(DESIGNATOR_7702)).toBe(true);
  });

  it("rejects ordinary contract code and empty code", () => {
    expect(isEip7702Designator(PROXY_CODE)).toBe(false);
    expect(isEip7702Designator(undefined)).toBe(false);
    expect(isEip7702Designator("0x")).toBe(false);
  });

  it("rejects an ef0100 prefix with the wrong length", () => {
    expect(isEip7702Designator("0xef0100")).toBe(false);
  });
});

describe("checkAddress on both chains (mocked RPC)", () => {
  it("classifies vitalik.eth as an exposed EOA on Ethereum and Base", async () => {
    const result = await checkAddress(VITALIK, {
      ethereum: stubReader({ [VITALIK.toLowerCase()]: { nonce: 1500 } }),
      base: stubReader({ [VITALIK.toLowerCase()]: { nonce: 42 } }),
    });
    expect(result.overall).toBe("exposed-eoa");
    expect(result.chains).toHaveLength(2);
    for (const chain of result.chains) {
      expect(chain.ok).toBe(true);
      if (chain.ok) {
        expect(chain.kind).toBe("exposed-eoa");
        expect(chain.nonce).toBeGreaterThan(0);
      }
    }
  });

  it("classifies the burn address as fresh on both chains", async () => {
    const result = await checkAddress(BURN_ADDRESS, {
      ethereum: stubReader({}),
      base: stubReader({}),
    });
    expect(result.overall).toBe("fresh");
    for (const chain of result.chains) {
      expect(chain.ok && chain.kind).toBe("fresh");
    }
  });

  it("classifies the Gnosis DAO Safe as a contract overall, fresh on Base", async () => {
    const result = await checkAddress(GNOSIS_DAO_SAFE, {
      ethereum: stubReader({
        [GNOSIS_DAO_SAFE.toLowerCase()]: { nonce: 0, code: PROXY_CODE },
      }),
      base: stubReader({}),
    });
    expect(result.overall).toBe("contract");
    const eth = result.chains.find((c) => c.chain === "ethereum");
    const base = result.chains.find((c) => c.chain === "base");
    expect(eth?.ok && eth.kind).toBe("contract");
    expect(base?.ok && base.kind).toBe("fresh");
  });

  it("flags an address that only ever transacted on Base as exposed", async () => {
    const result = await checkAddress(BASE_ONLY_USER, {
      ethereum: stubReader({}),
      base: stubReader({ [BASE_ONLY_USER.toLowerCase()]: { nonce: 7 } }),
    });
    expect(result.overall).toBe("exposed-eoa");
    const eth = result.chains.find((c) => c.chain === "ethereum");
    expect(eth?.ok && eth.kind).toBe("fresh");
  });

  it("treats a 7702-delegated EOA as exposed, not as a contract wallet", async () => {
    const result = await checkAddress(DELEGATED_EOA, {
      ethereum: stubReader({
        [DELEGATED_EOA.toLowerCase()]: { nonce: 0, code: DESIGNATOR_7702 },
      }),
      base: stubReader({}),
    });
    expect(result.overall).toBe("exposed-eoa");
    const eth = result.chains.find((c) => c.chain === "ethereum");
    expect(eth?.ok && eth.isDelegatedEoa).toBe(true);
  });

  it("returns a checksummed address even for lowercase input", async () => {
    const result = await checkAddress(
      VITALIK.toLowerCase() as `0x${string}`,
      { ethereum: stubReader({}), base: stubReader({}) },
    );
    expect(result.address).toBe(VITALIK);
  });

  it("keeps going when one chain's RPC fails", async () => {
    const result = await checkAddress(VITALIK, {
      ethereum: stubReader({ [VITALIK.toLowerCase()]: { nonce: 10 } }),
      base: failingReader(),
    });
    expect(result.overall).toBe("exposed-eoa");
    const base = result.chains.find((c) => c.chain === "base");
    expect(base?.ok).toBe(false);
  });

  it("reports unknown when every chain fails", async () => {
    const result = await checkAddress(VITALIK, {
      ethereum: failingReader(),
      base: failingReader(),
    });
    expect(result.overall).toBe("unknown");
  });
});

describe("combineOverall precedence", () => {
  const ok = (
    chain: "ethereum" | "base",
    kind: "fresh" | "exposed-eoa" | "contract",
  ): ChainStatus => ({
    chain,
    ok: true,
    nonce: kind === "fresh" ? 0 : 1,
    hasCode: kind === "contract",
    isDelegatedEoa: false,
    kind,
  });

  it("contract outranks exposure", () => {
    expect(combineOverall([ok("ethereum", "contract"), ok("base", "exposed-eoa")])).toBe(
      "contract",
    );
  });

  it("exposure outranks fresh", () => {
    expect(combineOverall([ok("ethereum", "fresh"), ok("base", "exposed-eoa")])).toBe(
      "exposed-eoa",
    );
  });
});

describe("parseInput", () => {
  it("accepts and checksums a lowercase address", () => {
    const parsed = parseInput(` ${VITALIK.toLowerCase()} `);
    expect(parsed).toEqual({ type: "address", address: VITALIK });
  });

  it("accepts an ENS name, case-insensitively", () => {
    expect(parseInput("Vitalik.ETH")).toEqual({ type: "ens", name: "vitalik.eth" });
    expect(parseInput("my-wallet.base.eth")).toEqual({
      type: "ens",
      name: "my-wallet.base.eth",
    });
  });

  it("accepts Arabic-script and mixed ENS names", () => {
    expect(parseInput("فيتاليك.eth")).toEqual({ type: "ens", name: "فيتاليك.eth" });
    expect(parseInput("Vitalik.شبكة")).toEqual({ type: "ens", name: "vitalik.شبكة" });
  });

  it("rejects a malformed 0x string with a helpful reason", () => {
    const parsed = parseInput("0x1234");
    expect(parsed.type).toBe("invalid");
  });

  it("rejects free text", () => {
    expect(parseInput("hello world").type).toBe("invalid");
  });

  it("flags empty input", () => {
    expect(parseInput("   ").type).toBe("empty");
  });

  it("rejects a private key and a seed phrase without treating them as an address", () => {
    const privateKey = `0x${"ab".repeat(32)}`;
    expect(privateKey.slice(2)).toHaveLength(64);
    expect(parseInput(privateKey).type).toBe("invalid");
    expect(
      parseInput(
        "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
      ).type,
    ).toBe("invalid");
  });

  it("matches viem checksums for mixed, lower, and upper case", () => {
    const samples = [VITALIK, BURN_ADDRESS, GNOSIS_DAO_SAFE, `0x${"ab".repeat(20)}`];
    for (const sample of samples) {
      expect(parseInput(sample.toLowerCase())).toEqual({
        type: "address",
        address: getAddress(sample),
      });
      expect(parseInput(sample.toUpperCase().replace("0X", "0x"))).toEqual({
        type: "address",
        address: getAddress(sample),
      });
    }
    expect(parseInput(VITALIK)).toEqual({ type: "address", address: VITALIK });
  });
});

describe("the first page does not import the RPC client", () => {
  it("keeps viem inside the chains module that loads on demand", () => {
    const check = readFileSync(new URL("./check.ts", import.meta.url), "utf8");
    const checker = readFileSync(
      new URL("../components/AddressChecker.tsx", import.meta.url),
      "utf8",
    );
    const loader = readFileSync(new URL("./loadChains.ts", import.meta.url), "utf8");
    expect(check).not.toMatch(/from ["']viem["']/);
    expect(checker).not.toContain('from "@/lib/chains"');
    expect(checker).not.toContain('from "@/lib/rpcHosts"');
    expect(checker).not.toContain('from "@/lib/secrets"');
    expect(checker).not.toContain("bip39English");
    expect(checker).not.toContain("ethereum-rpc.publicnode.com");
    expect(checker).not.toContain("mainnet.base.org");
    expect(checker).toContain("copy.rpcNote");
    expect(checker).toContain('dir="ltr"');
    expect(checker.indexOf("copy.rpcNote")).toBeLessThan(checker.indexOf("function ResultPanel"));
    expect(checker).not.toContain("from 'viem'");
    expect(checker).toContain("loadChains()");
    expect(checker).not.toMatch(/\bfetch\s*\(/);
    const run = checker.slice(checker.indexOf("async function runCheck"), checker.indexOf("const loading"));
    expect(run).toContain('import("@/lib/secrets")');
    expect(run.indexOf('import("@/lib/secrets")')).toBeLessThan(run.indexOf("loadChains()"));
    expect(run).toContain('setInput("")');
    expect(run.indexOf('setInput("")')).toBeLessThan(run.indexOf("loadChains()"));
    expect(run).toContain("history.replaceState");
    expect(run.indexOf("history.replaceState")).toBeLessThan(run.indexOf("loadChains()"));
    expect(checker).toContain('pathForLocale("/help/#recovery-words"');
    expect(checker).toContain("copy.secretBody");
    expect(checker).toContain('"(seed phrase)"');
    expect(checker).toContain('"(private key)"');
    expect(checker.indexOf("data-agent-role=\"secret-warning\"")).toBeLessThan(
      checker.indexOf("checker-samples"),
    );
    expect(loader).toContain('import("@/lib/chains")');
  });
});
