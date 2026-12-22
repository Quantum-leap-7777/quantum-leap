/**
 * Plain-language copy for the fresh verdict.
 *
 * The check only reads Ethereum and Base. A fresh result must not sound like
 * the key is hidden everywhere.
 */

export const FRESH_VERDICT = {
  title: "Not visible on Ethereum or Base",
  summary:
    "This address has not sent a transaction on Ethereum or Base. On those two networks, the key is still hidden. If you have used this wallet on another network, or signed a message or an approval with it, the key may already be visible. That is okay. Exposed does not mean broken.",
} as const;

/** Badge on a single chain row when that chain shows no send. */
export const FRESH_CHAIN_BADGE = "Not sent here.";
