import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Bring someone I trust — co-signer & recovery",
  description:
    "Add a trusted family member, friend, or advisor as a co-signer or recovery contact for your quantum-safe migration. Coming soon.",
};

export default function BringSomeonePage() {
  return (
    <ComingSoon
      title="Bring someone I trust"
      lead="Nobody should face a migration alone. This path sets up a trusted person — family, friend, or advisor — as a co-signer or recovery contact, with carefully limited powers."
      features={[
        "Invite a trusted person to co-sign your migration: both of you must approve before anything moves.",
        "Set up social recovery on your new quantum-safe account, so a lost device isn't a lost life's savings.",
        "Clear, limited roles: your helper can approve or recover — they can never spend on their own.",
        "Plain-language explainers you can share with your helper so they know exactly what they're agreeing to.",
        "Designed with less technical users in mind — large print, no jargon, and nothing time-pressured.",
      ]}
    />
  );
}
