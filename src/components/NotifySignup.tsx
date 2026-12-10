"use client";

import { useState } from "react";

/**
 * Phase 1 placeholder: UI only, clearly labeled as coming soon.
 * Nothing is sent or stored anywhere — submitting just explains that.
 */
export function NotifySignup() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="card notify-card">
      <h3>
        Get an alert when post-quantum support goes live{" "}
        <span className="status-badge soon">Coming soon</span>
      </h3>
      <p className="section-intro">
        When Base and Safe ship post-quantum account support, we plan to send
        one plain-language email: what changed, whether you need to act, and a
        link to the official announcement. No marketing, ever.
      </p>
      <form
        className="notify-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <label className="visually-hidden" htmlFor="notify-email">
          Email address
        </label>
        <input
          id="notify-email"
          className="notify-input"
          type="email"
          placeholder="you@example.org"
          autoComplete="email"
        />
        <button type="submit" className="button secondary">
          Notify me
        </button>
      </form>
      {submitted && (
        <p className="notify-confirmation" role="status">
          Sign-up isn&rsquo;t live yet — this form is a preview and nothing was
          sent or stored. Until it launches, watch the official Base and Safe
          channels for announcements.
        </p>
      )}
      <p className="notify-note">
        This form doesn&rsquo;t store anything today. When it launches, it will
        only ever ask for an email address — never a wallet, seed phrase, or
        key.
      </p>
    </div>
  );
}
