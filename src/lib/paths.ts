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
      "A short list if you want to get ready alone. No rush, and no money moves today.",
    status: "live",
    cta: "Read the steps",
  },
  {
    slug: "walk-me-through",
    title: "Walk me through it",
    tagline:
      "A calm, step-by-step tour for a first visit. No wallet to connect, no rush, and you can leave and come back.",
    status: "live",
    cta: "Start the guide",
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
      "Sit with a family member or a friend. They help you read. They never need your recovery words.",
    status: "live",
    cta: "Read the steps",
  },
  {
    slug: "organizations",
    title: "I run an organization",
    tagline:
      "A planning list for a nonprofit, a DAO, a small business, or a team that shares funds.",
    status: "live",
    cta: "Read the steps",
  },
];
