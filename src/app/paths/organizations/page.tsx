import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "I run an organization — contract & admin-key scanner",
  description:
    "Scan your organization's contracts, admin keys, and multisig signers for quantum exposure, with a readiness report to share. Coming soon.",
};

export default function OrganizationsPage() {
  return (
    <ComingSoon
      title="I run an organization"
      lead="DAOs, small businesses, and nonprofits hold keys in more places than they remember. This path finds them all and turns the result into a plan."
      features={[
        "Scan a list of contracts and treasury addresses in one go — upgrade admins, multisig owners, timelock proposers.",
        "Map every signer on your Safes and check each signer key's exposure, including nested Safes.",
        "Flag single points of failure: one exposed key that controls an upgrade path or the whole treasury.",
        "Produce a plain-language readiness report you can hand to your board, team, or auditors.",
        "Everything stays read-only and local to your browser — we never take custody or ask for keys.",
      ]}
    />
  );
}
