import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Do it myself — migration wizard",
  description:
    "A self-serve, step-by-step wizard for migrating to a quantum-safe account on Base and Ethereum. Coming soon: testnet targeted Q1 2027.",
};

export default function DoItMyselfPage() {
  return (
    <ComingSoon
      title="Do it myself"
      lead="A step-by-step migration wizard for people who are comfortable driving — it handles the sharp edges, you stay in control of every signature."
      features={[
        "Creates a new quantum-safe account and verifies it before anything moves — you always have a working destination first.",
        "Builds a move plan for your assets (coins, tokens, NFTs) with clear cost estimates, so nothing is forgotten at the old address.",
        "Explains every transaction before you sign it in your own wallet — the wizard never holds funds and never asks for keys.",
        "Lets you do a small test transfer first, and practice the whole flow on a testnet with no real money.",
        "Produces a simple receipt at the end: what moved, where, and what to update (exchanges, payroll, ENS records).",
      ]}
    />
  );
}
