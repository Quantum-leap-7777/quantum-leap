import { describe, expect, it } from "vitest";
import {
  checkAddress,
  parseInput,
  type AccountKind,
  type ChainReader,
} from "./check";
import { SAMPLE_CHECKS } from "./samples";

/**
 * The one-click samples are part of the onboarding UX: each must parse as a
 * valid input, and together they must demonstrate every result kind. The RPC
 * responses here are mocked to mirror what the live chains return for these
 * well-known addresses.
 */

const VITALIK_ADDRESS = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
// vitalik.eth carries an EIP-7702 delegation on both chains (23-byte code).
const DESIGNATOR_7702 = ("0xef0100" + "11".repeat(20)) as `0x${string}`;
const SAFE_PROXY_CODE =
  "0x608060405273ffffffffffffffffffffffffffffffffffff" as `0x${string}`;

/** Realistic mocked chain state per sample, keyed by lowercase address. */
const MOCKED_STATE: Record<string, { nonce: number; code?: `0x${string}` }> = {
  // burn address: receives, never sends
  "0x000000000000000000000000000000000000dead": { nonce: 0 },
  // vitalik.eth: thousands of sends plus a 7702 delegation
  [VITALIK_ADDRESS.toLowerCase()]: { nonce: 5979, code: DESIGNATOR_7702 },
  // Gnosis DAO treasury Safe: proxy contract code
  "0x849d52316331967b6ff1198e5e32a0eb168d039d": {
    nonce: 1,
    code: SAFE_PROXY_CODE,
  },
};

function mockedReader(): ChainReader {
  return {
    async getTransactionCount({ address }) {
      return MOCKED_STATE[address.toLowerCase()]?.nonce ?? 0;
    },
    async getCode({ address }) {
      return MOCKED_STATE[address.toLowerCase()]?.code;
    },
  };
}

function sampleToAddress(value: string): `0x${string}` {
  const parsed = parseInput(value);
  if (parsed.type === "address") return parsed.address;
  if (parsed.type === "ens") {
    // The only ENS sample is vitalik.eth; resolution is mocked here because
    // these tests never touch the network.
    expect(parsed.name).toBe("vitalik.eth");
    return VITALIK_ADDRESS;
  }
  throw new Error(`Sample "${value}" did not parse as address or ENS`);
}

describe("one-click sample checks", () => {
  it("every sample parses as a valid address or ENS name", () => {
    for (const sample of SAMPLE_CHECKS) {
      const parsed = parseInput(sample.value);
      expect(["address", "ens"]).toContain(parsed.type);
    }
  });

  it("together the samples demonstrate all three result kinds", () => {
    const kinds = new Set(SAMPLE_CHECKS.map((s) => s.expectedKind));
    const allKinds: AccountKind[] = ["fresh", "exposed-eoa", "contract"];
    for (const kind of allKinds) {
      expect(kinds).toContain(kind);
    }
  });

  for (const sample of SAMPLE_CHECKS) {
    it(`"${sample.label}" classifies as ${sample.expectedKind} (mocked RPC)`, async () => {
      const address = sampleToAddress(sample.value);
      const result = await checkAddress(address, {
        ethereum: mockedReader(),
        base: mockedReader(),
      });
      expect(result.overall).toBe(sample.expectedKind);
    });
  }

  it("the exposed sample is a delegated EOA, not misread as a contract", async () => {
    const result = await checkAddress(VITALIK_ADDRESS, {
      ethereum: mockedReader(),
      base: mockedReader(),
    });
    expect(result.overall).toBe("exposed-eoa");
    const eth = result.chains.find((c) => c.chain === "ethereum");
    expect(eth?.ok && eth.isDelegatedEoa).toBe(true);
  });
});
