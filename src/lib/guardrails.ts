import { looksLikeSecret } from "./secrets";

/**
 * Practice rules for an imaginary AI assistant.
 * This does not control a wallet, an assistant, or a payment.
 * Nothing here is stored or sent.
 */

export const EXAMPLE_SHOP = "0x1111111111111111111111111111111111111111";
export const EXAMPLE_HELPER = "0x2222222222222222222222222222222222222222";
export const EXAMPLE_UNKNOWN = "0x9999999999999999999999999999999999999999";

export const EXAMPLE_LIMITS = {
  dailyCap: "50",
  spentToday: "10",
  allowedText: `${EXAMPLE_SHOP}\n${EXAMPLE_HELPER}`,
  delayMinutes: "30",
  approveAbove: "20",
  off: false,
} as const;

export type GuardrailFields = {
  off: boolean;
  dailyCap: string;
  spentToday: string;
  allowedText: string;
  delayMinutes: string;
  approveAbove: string;
  amount: string;
  recipient: string;
};

export type GuardrailOutcome =
  | { kind: "secret" }
  | { kind: "empty" }
  | { kind: "invalid"; field: "amount" | "cap" | "spent" | "delay" | "approve" | "recipient" | "allowed" }
  | { kind: "stopped"; reason: "off" | "recipient" | "daily" }
  | { kind: "held" }
  | { kind: "delayed"; minutes: number }
  | { kind: "allowed" };

export function emptyGuardrailFields(): GuardrailFields {
  return {
    off: false,
    dailyCap: "",
    spentToday: "",
    allowedText: "",
    delayMinutes: "",
    approveAbove: "",
    amount: "",
    recipient: "",
  };
}

export function exampleGuardrailFields(): GuardrailFields {
  return {
    ...EXAMPLE_LIMITS,
    amount: "",
    recipient: "",
  };
}

export function anyGuardrailText(fields: GuardrailFields): boolean {
  return (
    fields.off ||
    fields.dailyCap.trim() !== "" ||
    fields.spentToday.trim() !== "" ||
    fields.allowedText.trim() !== "" ||
    fields.delayMinutes.trim() !== "" ||
    fields.approveAbove.trim() !== "" ||
    fields.amount.trim() !== "" ||
    fields.recipient.trim() !== ""
  );
}

export function guardrailTexts(fields: GuardrailFields): string[] {
  return [
    fields.dailyCap,
    fields.spentToday,
    fields.allowedText,
    fields.delayMinutes,
    fields.approveAbove,
    fields.amount,
    fields.recipient,
  ];
}

/** True when any practice field looks like a seed phrase or a private key. */
export function guardrailHasSecret(fields: GuardrailFields): boolean {
  return guardrailTexts(fields).some((text) => looksLikeSecret(text));
}

function parseAmount(raw: string): number | null {
  const text = raw.trim();
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isFinite(value)) return null;
  return value;
}

function normalizeAddress(raw: string): string {
  return raw.trim().toLowerCase();
}

function isPracticeAddress(raw: string): boolean {
  return /^0x[0-9a-f]{40}$/.test(normalizeAddress(raw));
}

function allowedAddresses(raw: string): string[] | null {
  const parts = raw
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];
  if (parts.some((part) => !isPracticeAddress(part))) return null;
  return parts.map(normalizeAddress);
}

/**
 * Decide a practice request.
 * A pasted secret is refused first. Then the off switch stops everything.
 * An unknown address or a daily cap stops the request. An amount above the
 * approval limit is held for a person. A waiting period delays it.
 * Otherwise the practice request is allowed.
 */
export function judgeGuardrails(fields: GuardrailFields): GuardrailOutcome {
  if (guardrailHasSecret(fields)) return { kind: "secret" };

  if (fields.off) return { kind: "stopped", reason: "off" };

  const blanks = [
    fields.dailyCap,
    fields.spentToday,
    fields.allowedText,
    fields.delayMinutes,
    fields.approveAbove,
    fields.amount,
    fields.recipient,
  ];
  if (blanks.some((value) => value.trim() === "")) return { kind: "empty" };

  const dailyCap = parseAmount(fields.dailyCap);
  if (dailyCap === null) return { kind: "invalid", field: "cap" };
  const spentToday = parseAmount(fields.spentToday);
  if (spentToday === null) return { kind: "invalid", field: "spent" };
  const delayMinutes = parseAmount(fields.delayMinutes);
  if (delayMinutes === null) return { kind: "invalid", field: "delay" };
  const approveAbove = parseAmount(fields.approveAbove);
  if (approveAbove === null) return { kind: "invalid", field: "approve" };
  const amount = parseAmount(fields.amount);
  if (amount === null || amount <= 0) return { kind: "invalid", field: "amount" };

  const allowed = allowedAddresses(fields.allowedText);
  if (allowed === null) return { kind: "invalid", field: "allowed" };
  if (!isPracticeAddress(fields.recipient)) return { kind: "invalid", field: "recipient" };

  const recipient = normalizeAddress(fields.recipient);
  if (!allowed.includes(recipient)) return { kind: "stopped", reason: "recipient" };
  if (spentToday + amount > dailyCap) return { kind: "stopped", reason: "daily" };
  if (amount > approveAbove) return { kind: "held" };
  if (delayMinutes > 0) return { kind: "delayed", minutes: delayMinutes };
  return { kind: "allowed" };
}
