import type { AccountKind } from "./check";

/**
 * Public example addresses for one-click sample checks. All are well-known,
 * public addresses — trying one connects nothing and reveals nothing about
 * the visitor. Together they demonstrate all three result kinds.
 */
export interface SampleCheck {
  id: string;
  /** Button label shown in the checker. */
  label: string;
  /** What gets typed into the input (address or ENS name). */
  value: string;
  /** Short plain-language description shown with the result. */
  description: string;
  /** The result kind this sample demonstrates. */
  expectedKind: AccountKind;
}

export const SAMPLE_CHECKS: SampleCheck[] = [
  {
    id: "fresh",
    label: "Try a fresh wallet",
    value: "0x000000000000000000000000000000000000dEaD",
    description:
      "a public “burn” address that has only ever received, never sent",
    expectedKind: "fresh",
  },
  {
    id: "exposed",
    label: "Try an exposed wallet",
    value: "vitalik.eth",
    description:
      "the very active, public wallet of Ethereum's co-founder Vitalik Buterin",
    expectedKind: "exposed-eoa",
  },
  {
    id: "safe",
    label: "Try a Safe smart wallet",
    value: "0x849D52316331967b6fF1198e5E32A0eB168D039d",
    description: "the Gnosis DAO treasury, a well-known Safe smart wallet",
    expectedKind: "contract",
  },
];
