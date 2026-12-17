export interface PathInfo {
  slug: string;
  title: string;
  tagline: string;
  /** live: a guide you can use today. guide: a written explainer, not a tool. */
  status: "live" | "guide";
  cta: string;
}

export const PATHS: PathInfo[] = [
  {
    slug: "do-it-myself",
    title: "Do it myself",
    tagline:
      "A checklist you can read alone. It explains the steps. It does not move money.",
    status: "guide",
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
      "No migration today. Practical habits you can follow while you wait. Nothing on this page moves funds.",
    status: "live",
    cta: "Read the guidance",
  },
  {
    slug: "bring-someone",
    title: "Bring someone I trust",
    tagline:
      "How to sit with someone you trust and read together. It does not hand them your recovery words.",
    status: "guide",
    cta: "Read the steps",
  },
  {
    slug: "organizations",
    title: "I run an organization",
    tagline:
      "A planning list for a team that shares funds. It does not scan accounts or move money.",
    status: "guide",
    cta: "Read the steps",
  },
];
