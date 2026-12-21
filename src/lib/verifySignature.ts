import { getAddress, recoverMessageAddress } from "viem";
import { looksLikeSecret } from "./secrets";

/**
 * Offline check of a personal message signature.
 * Nothing is sent. A match means this address signed these exact words.
 * It does not prove who owns the address in real life.
 */

const SIGNATURE = /^0x[0-9a-fA-F]{130}$/;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export type VerifyResult =
  | { kind: "secret" }
  | { kind: "empty" }
  | { kind: "badAddress" }
  | { kind: "invalid" }
  | { kind: "match"; address: string }
  | { kind: "mismatch"; expected: string; signed: string }
  | { kind: "recovered"; address: string };

/** A 130-hex signature is not a private key. A seed phrase or a 64-hex key is. */
export function looksLikeVerifySecret(raw: string): boolean {
  const text = raw.trim();
  if (SIGNATURE.test(text)) return false;
  return looksLikeSecret(text);
}

export async function verifySignature(input: {
  message: string;
  signature: string;
  address: string;
}): Promise<VerifyResult> {
  if ([input.message, input.signature, input.address].some((field) => looksLikeVerifySecret(field))) {
    return { kind: "secret" };
  }

  // The message is checked exactly as pasted. A signature is tied to those bytes.
  const signature = input.signature.trim();
  const address = input.address.trim();
  if (!input.message.trim() || !signature) return { kind: "empty" };
  if (!SIGNATURE.test(signature)) return { kind: "invalid" };

  let signed: string;
  try {
    signed = getAddress(
      await recoverMessageAddress({
        message: input.message,
        signature: signature as `0x${string}`,
      }),
    );
  } catch {
    return { kind: "invalid" };
  }

  if (!address) return { kind: "recovered", address: signed };
  if (!ADDRESS.test(address)) return { kind: "badAddress" };

  const expected = getAddress(address);
  if (expected.toLowerCase() === signed.toLowerCase()) {
    return { kind: "match", address: signed };
  }
  return { kind: "mismatch", expected, signed };
}
