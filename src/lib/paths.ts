export interface PathInfo {
  slug: string;
  title: string;
  tagline: string;
  status: "live" | "soon";
  cta: string;
}

export const PATHS: PathInfo[] = [
  {
    slug: "do-it-myself",
    title: "Do it myself",
    tagline:
      "A step-by-step migration wizard for moving to a quantum-safe account on your own, at your own pace.",
    status: "soon",
    cta: "See what's planned",
  },
  {
    slug: "walk-me-through",
    title: "Walk me through it",
    tagline:
      "An AI guide that explains every step in plain language and checks your understanding before anything happens.",
    status: "soon",
    cta: "See what's planned",
  },
  {
    slug: "keep-me-safe",
    title: "Not yet — keep me safe meanwhile",
    tagline:
      "No migration today. Practical habits that keep your keys as safe as possible until the tools are ready.",
    status: "live",
    cta: "Read the guidance",
  },
  {
    slug: "bring-someone",
    title: "Bring someone I trust",
    tagline:
      "Add a co-signer or recovery contact — a family member, friend, or advisor — so you never face a migration alone.",
    status: "soon",
    cta: "See what's planned",
  },
  {
    slug: "organizations",
    title: "I run an organization",
    tagline:
      "A scanner for contracts, admin keys, and multisig signers, with a readiness report you can share with your team.",
    status: "soon",
    cta: "See what's planned",
  },
];
