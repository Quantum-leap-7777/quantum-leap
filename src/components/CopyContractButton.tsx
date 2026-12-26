"use client";

import { useState } from "react";
import { attemptCopy, copyButtonLabel, type CopyState } from "@/lib/copyText";

/** Copies the public contract address. Nothing is sent anywhere. */
export function CopyContractButton({
  value,
  idle,
  copied,
  failed,
}: {
  value: string;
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
        void attemptCopy(value).then(setState);
      }}
    >
      {copyButtonLabel(state, { idle, copied, failed })}
    </button>
  );
}
