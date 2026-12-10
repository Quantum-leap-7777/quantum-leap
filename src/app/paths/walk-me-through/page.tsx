import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Walk me through it — AI-guided migration",
  description:
    "An AI guide that explains each migration step in plain language and checks your understanding before anything happens. Coming soon.",
};

export default function WalkMeThroughPage() {
  return (
    <ComingSoon
      title="Walk me through it"
      lead="The same safe migration as the wizard, with a patient guide alongside — ask anything, as many times as you like, in your own words."
      features={[
        "A conversational guide that explains what's happening at every step, in plain language and your preferred level of detail.",
        "Checks your understanding before each irreversible step — it will slow down, never rush you.",
        "Answers questions like \"what is a signer?\" or \"why do I need a test transfer?\" without judgment.",
        "Built-in scam awareness: the guide reminds you what it will never ask for, and flags anything that looks off.",
        "The guide can read only what you paste or approve — it has no access to your wallet, keys, or funds.",
      ]}
    />
  );
}
