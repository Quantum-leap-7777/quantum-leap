export type CopyState = "idle" | "copied" | "failed";

export function copyButtonLabel(
  state: CopyState,
  labels: { idle: string; copied: string; failed: string },
): string {
  if (state === "copied") return labels.copied;
  if (state === "failed") return labels.failed;
  return labels.idle;
}

/** Copy text. Any missing API or rejection is a visible failure, not a silent one. */
export async function attemptCopy(
  text: string,
  clipboard: { writeText?: (value: string) => Promise<void> } | null = typeof navigator ===
    "undefined"
    ? null
    : navigator.clipboard,
): Promise<CopyState> {
  try {
    if (!clipboard?.writeText) return "failed";
    await clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
