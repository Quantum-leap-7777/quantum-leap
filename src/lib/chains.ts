import { createPublicClient, http } from "viem";
import { base, mainnet } from "viem/chains";
import { normalize } from "viem/ens";
import type { ChainKey, ChainReader } from "./check";

/**
 * Public, keyless RPC endpoints. Both can be overridden at build time via
 * environment variables (see .env.example). Everything here is read-only.
 */
export const DEFAULT_ETH_RPC_URL = "https://ethereum-rpc.publicnode.com";
export const DEFAULT_BASE_RPC_URL = "https://mainnet.base.org";

export const ETH_RPC_URL =
  process.env.NEXT_PUBLIC_ETH_RPC_URL || DEFAULT_ETH_RPC_URL;
export const BASE_RPC_URL =
  process.env.NEXT_PUBLIC_BASE_RPC_URL || DEFAULT_BASE_RPC_URL;

function ethereumClient() {
  return createPublicClient({
    chain: mainnet,
    transport: http(ETH_RPC_URL, { retryCount: 2 }),
  });
}

function baseClient() {
  return createPublicClient({
    chain: base,
    transport: http(BASE_RPC_URL, { retryCount: 2 }),
  });
}

export function makeChainReaders(): Record<ChainKey, ChainReader> {
  return {
    ethereum: ethereumClient(),
    base: baseClient(),
  };
}

/** Resolve an ENS name on Ethereum mainnet. Returns null when unregistered. */
export async function resolveEnsName(
  name: string,
): Promise<`0x${string}` | null> {
  const client = ethereumClient();
  return client.getEnsAddress({ name: normalize(name) });
}
