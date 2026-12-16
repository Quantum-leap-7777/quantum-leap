"use client";

import { useState } from "react";
import { attemptCopy, copyButtonLabel, type CopyState } from "@/lib/copyText";

/** Copies this page's address. Nothing is sent anywhere. */
export function CopyPageLink({
  idle,
  copied,
  failed,
}: {
  idle: string;
  copied: string;
  failed: string;
}) {
  const [state, setState] = useState<CopyState>("idle");

  return (
    <button
      type="button"
      className="button"
      onClick={() => {
        void attemptCopy(window.location.href).then(setState);
      }}
    >
      {copyButtonLabel(state, { idle, copied, failed })}
    </button>
  );
}

/** Opens the browser's own print dialog for the conversation list. */
export function PrintListButton({ label }: { label: string }) {
  return (
    <button type="button" className="button secondary" onClick={() => window.print()}>
      {label}
    </button>
  );
}
