"use client";

import type { NotifyCopy } from "@/i18n/slices";

const REPO_URL = "https://origin.cursor.com/git/chad-karl/quantum-leap";

export function NotifySignup({ notify, statusSoon }: NotifyCopy) {
  const copy = notify;

  return (
    <div className="airy-panel notify-card">
      <h3>
        {copy.title}{" "}
        <span className="status-badge soon">{statusSoon}</span>
      </h3>
      <p className="section-intro">{copy.body}</p>
      <p className="notify-soon">{copy.alerts}</p>
      <p className="notify-note">{copy.note}</p>
      <p>
        <a href={REPO_URL} rel="noopener noreferrer">
          {copy.repo}
        </a>
      </p>
    </div>
  );
}
