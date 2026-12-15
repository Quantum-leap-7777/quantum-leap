"use client";

import { useMessages } from "@/i18n/MessagesProvider";

const REPO_URL = "https://origin.cursor.com/git/chad-karl/quantum-leap";

export function NotifySignup() {
  const { messages } = useMessages();
  const copy = messages.notify;

  return (
    <div className="card notify-card">
      <h3>
        {copy.title}{" "}
        <span className="status-badge soon">{messages.paths.statusSoon}</span>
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
