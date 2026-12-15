import type { AccountKind } from "./check";

/**
 * Step order for the "Walk me through it" guide.
 * Pure helpers so tests can cover navigation and saved progress
 * without a browser. The page stores only the step and the last
 * verdict kind in localStorage. Nothing is sent anywhere.
 */

export const WALKTHROUGH_STEP_KEY = "qss-walkthrough-step";
export const WALKTHROUGH_VERDICT_KEY = "qss-walkthrough-verdict";

export const WALKTHROUGH_STEPS = [
  { id: "happening", title: "What's happening" },
  { id: "address", title: "Find your address" },
  { id: "check", title: "Check it" },
  { id: "means", title: "What it means" },
  { id: "now", title: "What to do now" },
  { id: "later", title: "What to do later" },
  { id: "done", title: "You did it" },
] as const;

export type WalkthroughStepId = (typeof WALKTHROUGH_STEPS)[number]["id"];

const VERDICTS: readonly AccountKind[] = ["fresh", "exposed-eoa", "contract"];

export function clampStep(value: number): number {
  if (!Number.isInteger(value)) return 1;
  if (value < 1 || value > WALKTHROUGH_STEPS.length) return 1;
  return value;
}

/** Read a saved step. Missing or junk values start over at step 1. */
export function parseStoredStep(raw: string | null): number {
  if (raw === null) return 1;
  return clampStep(Number(raw));
}

export function nextStep(current: number): number {
  const step = clampStep(current);
  return Math.min(WALKTHROUGH_STEPS.length, step + 1);
}

export function previousStep(current: number): number {
  const step = clampStep(current);
  return Math.max(1, step - 1);
}

export function parseStoredVerdict(raw: string | null): AccountKind | null {
  if (raw === null) return null;
  return VERDICTS.find((kind) => kind === raw) ?? null;
}

export function stepTitle(step: number): string {
  const index = clampStep(step) - 1;
  return WALKTHROUGH_STEPS[index].title;
}
