/**
 * The RPC client (viem) lives in this async chunk.
 * Call it when the checker field is focused or a check starts, not on first paint.
 */
export function loadChains() {
  return import("@/lib/chains");
}
