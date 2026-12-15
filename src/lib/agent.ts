import type {
  AccountKind,
  ChainKey,
  CheckResult,
} from "./check";

/**
 * Helpers for the machine-readable side of the quick check: the
 * `/?address=<address-or-ens>` query interface and the structured JSON view
 * of a result. Pure functions, so tests can cover them without a browser.
 */

export const CHAIN_IDS: Record<ChainKey, number> = {
  ethereum: 1,
  base: 8453,
};

export const SAFETY_REMINDER =
  "Exposed does not mean broken and no action is needed today. Quantum-Safe Switch is read-only: it never asks for seed phrases or private keys, and it never holds funds. Real migrations are announced by official sources and never rush you.";

export const VERDICT_LABELS: Record<AccountKind, string> = {
  fresh: "key not visible on Ethereum or Base (no transaction sent there)",
  "exposed-eoa": "key exposed (an EOA that has signed onchain)",
  contract: "smart contract wallet (depends on its signers)",
};

/**
 * Shown to agents next to the fresh verdict. The check does not look at
 * other networks or at signatures that never became a transaction.
 */
export const FRESH_VERDICT_LIMITATION =
  "The quick check only looks at Ethereum and Base. The same key may already be visible from use on another network, or from a signature such as an EIP-2612 permit, a Permit2 signature, or a Sign-in with Ethereum message. A signature lets anyone derive the public key. A fresh verdict is not a guarantee the key is secret everywhere.";

/**
 * Extract the `address` parameter from a location search string.
 * Accepts input with or without the leading "?". Returns null when absent
 * or blank; the value is validated later by parseInput, not here.
 */
export function getAddressFromQuery(search: string): string | null {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const value = params.get("address");
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export interface AgentChainJson {
  chain: ChainKey;
  chainId: number;
  ok: boolean;
  nonce: number | null;
  hasCode: boolean | null;
  isDelegatedEoa: boolean | null;
  kind: AccountKind | null;
  error: string | null;
}

export interface AgentCheckJson {
  tool: "Quantum-Safe Switch";
  spec: "/agent-spec.json";
  input: string;
  ensName: string | null;
  resolvedAddress: `0x${string}`;
  verdict: AccountKind | "unknown";
  verdictLabel: string;
  chains: AgentChainJson[];
  checkedAt: string;
  safetyReminder: string;
}

/** Serialize a check result into the stable JSON shape shown to agents. */
export function resultToAgentJson(
  result: CheckResult,
  options: { input: string; ensName?: string; now?: Date },
): AgentCheckJson {
  return {
    tool: "Quantum-Safe Switch",
    spec: "/agent-spec.json",
    input: options.input,
    ensName: options.ensName ?? null,
    resolvedAddress: result.address,
    verdict: result.overall,
    verdictLabel:
      result.overall === "unknown"
        ? "unknown (every chain lookup failed)"
        : VERDICT_LABELS[result.overall],
    chains: result.chains.map((chain) =>
      chain.ok
        ? {
            chain: chain.chain,
            chainId: CHAIN_IDS[chain.chain],
            ok: true,
            nonce: chain.nonce,
            hasCode: chain.hasCode,
            isDelegatedEoa: chain.isDelegatedEoa,
            kind: chain.kind,
            error: null,
          }
        : {
            chain: chain.chain,
            chainId: CHAIN_IDS[chain.chain],
            ok: false,
            nonce: null,
            hasCode: null,
            isDelegatedEoa: null,
            kind: null,
            error: chain.error,
          },
    ),
    checkedAt: (options.now ?? new Date()).toISOString(),
    safetyReminder: SAFETY_REMINDER,
  };
}
