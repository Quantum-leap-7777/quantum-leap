/**
 * The only place the quick check's public lookup addresses are written.
 * chains.ts calls these URLs. The sentence next to the field is filled from them.
 */

export const ETH_RPC_HOST = "ethereum-rpc.publicnode.com";
export const BASE_RPC_HOST = "mainnet.base.org";

export const DEFAULT_ETH_RPC_URL = `https://${ETH_RPC_HOST}`;
export const DEFAULT_BASE_RPC_URL = `https://${BASE_RPC_HOST}`;

export const ETH_RPC_URL =
  process.env.NEXT_PUBLIC_ETH_RPC_URL || DEFAULT_ETH_RPC_URL;
export const BASE_RPC_URL =
  process.env.NEXT_PUBLIC_BASE_RPC_URL || DEFAULT_BASE_RPC_URL;

export function hostFromRpcUrl(url: string): string {
  return new URL(url).host;
}

/**
 * Fill a translated sentence with the hosts the check will actually call.
 * Templates keep `{ethHost}` and `{baseHost}` so a translation cannot invent a different name.
 */
export function rpcServiceNote(
  template: string,
  ethUrl: string = ETH_RPC_URL,
  baseUrl: string = BASE_RPC_URL,
): string {
  return template
    .replaceAll("{ethHost}", hostFromRpcUrl(ethUrl))
    .replaceAll("{baseHost}", hostFromRpcUrl(baseUrl));
}
