/**
 * Precomputed samples for the signature check.
 * The address is the well-known Hardhat/Anvil test account #0.
 * The private key is not stored here, and it is not shipped to the browser.
 * These samples are labeled as examples on the page. They are not a real proof.
 */

export const SAMPLE_ADDRESS = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

export const SAMPLE_MESSAGE =
  "Sample charity note: The River Fund will match gifts on 12 May. This note is signed by the sample test address, not by a real charity.";

export const SAMPLE_SIGNATURE =
  "0x047c15b69d749b248ec6ee34b4485e6a6a232627bf8ffb57c2de8828cc10ed397f90eacdc519e699191d3f8fb57109ac0ea063438294165e24623a63b1413f5c1b";

/** The same note with one digit changed, so the seal no longer matches. */
export const EDITED_MESSAGE =
  "Sample charity note: The River Fund will match gifts on 13 May. This note is signed by the sample test address, not by a real charity.";

export const VERIFY_EXAMPLES = {
  match: {
    message: SAMPLE_MESSAGE,
    signature: SAMPLE_SIGNATURE,
    address: SAMPLE_ADDRESS,
  },
  edited: {
    message: EDITED_MESSAGE,
    signature: SAMPLE_SIGNATURE,
    address: SAMPLE_ADDRESS,
  },
} as const;

export type VerifyFields = {
  message: string;
  signature: string;
  address: string;
};

export function emptyVerifyFields(): VerifyFields {
  return { message: "", signature: "", address: "" };
}

export function isVerifyExample(fields: VerifyFields): boolean {
  return Object.values(VERIFY_EXAMPLES).some(
    (example) =>
      fields.message === example.message &&
      fields.signature === example.signature &&
      fields.address === example.address,
  );
}

export function anyVerifyText(fields: VerifyFields): boolean {
  return Boolean(fields.message || fields.signature || fields.address);
}
