import { toChecksumAddress } from "./checksum";

/**
 * Core, pure logic for the read-only quick check.
 *
 * The check never connects to a wallet, never signs anything, and never asks
 * for secrets. It only reads two public facts per chain:
 *
 *   1. the transaction count ("nonce") of the address — a nonce above zero
 *      means the account has sent at least one transaction, which reveals its
 *      public key onchain;
 *   2. the code stored at the address — code means it is a smart contract
 *      account (for example a Safe), whose security depends on its signers.
 *
 * EIP-7702 is handled as a special case: a delegated EOA stores a 23-byte
 * "designator" (0xef0100 + address) as code. That account is still an EOA,
 * and setting the delegation required publishing a signature, so its key is
 * considered exposed even when its nonce is zero.
 */

export type ChainKey = "ethereum" | "base";

export const CHAIN_LABELS: Record<ChainKey, string> = {
  ethereum: "Ethereum mainnet",
  base: "Base mainnet",
};

/** The minimal read-only surface we need from a viem PublicClient. */
export interface ChainReader {
  getTransactionCount(args: { address: `0x${string}` }): Promise<number>;
  getCode(args: {
    address: `0x${string}`;
  }): Promise<`0x${string}` | undefined>;
}

export type AccountKind =
  | "fresh" // never sent a transaction; public key not revealed yet
  | "exposed-eoa" // an EOA that has signed onchain; public key is visible
  | "contract"; // a smart contract account; depends on its signers

export type ChainStatus =
  | {
      chain: ChainKey;
      ok: true;
      nonce: number;
      hasCode: boolean;
      /** True when the code is an EIP-7702 delegation designator. */
      isDelegatedEoa: boolean;
      kind: AccountKind;
    }
  | {
      chain: ChainKey;
      ok: false;
      error: string;
    };

export interface CheckResult {
  address: `0x${string}`;
  chains: ChainStatus[];
  /** "unknown" only when every chain lookup failed. */
  overall: AccountKind | "unknown";
}

export const EIP_7702_PREFIX = "0xef0100";
export const EIP_7702_CODE_BYTE_LENGTH = 23;

export function isEip7702Designator(code: `0x${string}` | undefined): boolean {
  return (
    typeof code === "string" &&
    code.toLowerCase().startsWith(EIP_7702_PREFIX) &&
    code.length === 2 + EIP_7702_CODE_BYTE_LENGTH * 2 // 0x + 23 bytes
  );
}

export function classifyAccount(
  nonce: number,
  code: `0x${string}` | undefined,
): { kind: AccountKind; hasCode: boolean; isDelegatedEoa: boolean } {
  const hasCode = typeof code === "string" && code !== "0x" && code.length > 2;
  if (hasCode) {
    if (isEip7702Designator(code)) {
      // Still an EOA; publishing the delegation revealed a signature, so the
      // key counts as exposed even with a zero nonce.
      return { kind: "exposed-eoa", hasCode: true, isDelegatedEoa: true };
    }
    return { kind: "contract", hasCode: true, isDelegatedEoa: false };
  }
  if (nonce > 0) {
    return { kind: "exposed-eoa", hasCode: false, isDelegatedEoa: false };
  }
  return { kind: "fresh", hasCode: false, isDelegatedEoa: false };
}

async function checkOnChain(
  chain: ChainKey,
  reader: ChainReader,
  address: `0x${string}`,
): Promise<ChainStatus> {
  try {
    const [nonce, code] = await Promise.all([
      reader.getTransactionCount({ address }),
      reader.getCode({ address }),
    ]);
    const { kind, hasCode, isDelegatedEoa } = classifyAccount(nonce, code);
    return { chain, ok: true, nonce, hasCode, isDelegatedEoa, kind };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "The network request failed.";
    return { chain, ok: false, error: message };
  }
}

/**
 * Combine per-chain findings into one headline answer.
 * Precedence: contract > exposed EOA > fresh. A contract on any chain means
 * the "smart contract account" guidance applies; otherwise any exposure
 * anywhere means the key is public.
 */
export function combineOverall(
  chains: ChainStatus[],
): AccountKind | "unknown" {
  const okChains = chains.filter((c) => c.ok);
  if (okChains.length === 0) return "unknown";
  if (okChains.some((c) => c.kind === "contract")) return "contract";
  if (okChains.some((c) => c.kind === "exposed-eoa")) return "exposed-eoa";
  return "fresh";
}

export async function checkAddress(
  address: `0x${string}`,
  readers: Record<ChainKey, ChainReader>,
): Promise<CheckResult> {
  const normalized = toChecksumAddress(address);
  const chains = await Promise.all([
    checkOnChain("ethereum", readers.ethereum, normalized),
    checkOnChain("base", readers.base, normalized),
  ]);
  return { address: normalized, chains, overall: combineOverall(chains) };
}

export type ParsedInput =
  | { type: "address"; address: `0x${string}` }
  | { type: "ens"; name: string }
  | { type: "empty" }
  | { type: "invalid"; reason: string };

/** Loose ENS shape: at least one dot, a plausible TLD, no spaces. Letters may be Latin or another script. */
const ENS_PATTERN = /^[\p{L}\p{N}()[\]_-]+(?:\.[\p{L}\p{N}()[\]_-]+)*\.[\p{L}]{2,}$/u;
const ADDRESS_BODY = /^[0-9a-fA-F]{40}$/;

export function parseInput(raw: string): ParsedInput {
  const trimmed = raw.trim();
  if (trimmed === "") return { type: "empty" };
  if (trimmed.startsWith("0x") || trimmed.startsWith("0X")) {
    const body = trimmed.slice(2);
    if (!ADDRESS_BODY.test(body)) {
      return {
        type: "invalid",
        reason:
          "That looks like an address, but it isn't valid. An address is 0x followed by exactly 40 letters (a–f) and digits.",
      };
    }
    const checksummed = toChecksumAddress(`0x${body}`);
    const mixed = body !== body.toLowerCase() && body !== body.toUpperCase();
    if (mixed && `0x${body}` !== checksummed) {
      return {
        type: "invalid",
        reason:
          "That looks like an address, but it isn't valid. An address is 0x followed by exactly 40 letters (a–f) and digits.",
      };
    }
    return { type: "address", address: checksummed };
  }
  const lowered = trimmed.toLowerCase();
  if (ENS_PATTERN.test(lowered)) {
    return { type: "ens", name: lowered };
  }
  return {
    type: "invalid",
    reason:
      "Please paste a public address (starting with 0x) or an ENS name (like yourname.eth).",
  };
}
