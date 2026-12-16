"use client";

import { useMessages } from "@/i18n/MessagesProvider";

export function SafetyBanner() {
  const { messages } = useMessages();
  return (
    <div className="safety-banner" role="region" aria-label={messages.bannerRegion} data-read="block">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
      <span>
        <strong>{messages.banner}</strong>
      </span>
    </div>
  );
}
