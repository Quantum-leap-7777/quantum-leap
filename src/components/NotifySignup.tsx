"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { getMessages } from "@/i18n/messages";
import { localeFromPath } from "@/i18n/locales";

const REPO_URL = "https://origin.cursor.com/git/chad-karl/quantum-leap";

export function NotifySignup() {
  const pathname = usePathname() ?? "/";
  const copy = getMessages(localeFromPath(pathname) ?? "en").notify;
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="card notify-card">
      <h3>
        {copy.title} <span className="status-badge soon">{getMessages(localeFromPath(pathname) ?? "en").paths.statusSoon}</span>
      </h3>
      <p className="section-intro">{copy.body}</p>
      <form
        className="notify-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <label className="visually-hidden" htmlFor="notify-email">
          {copy.emailLabel}
        </label>
        <input
          id="notify-email"
          className="notify-input"
          type="email"
          placeholder={copy.placeholder}
          autoComplete="email"
        />
        <button type="submit" className="button secondary">
          {copy.button}
        </button>
      </form>
      {submitted && (
        <p className="notify-confirmation" role="status">
          {copy.confirmation}
        </p>
      )}
      <p className="notify-note">{copy.note}</p>
      <p>
        <a href={REPO_URL} rel="noopener noreferrer">
          {copy.repo}
        </a>
      </p>
    </div>
  );
}
