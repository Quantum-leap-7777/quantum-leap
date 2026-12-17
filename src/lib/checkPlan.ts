import { parseInput } from "./check";

/**
 * Decide what the quick check may do with a paste.
 * A secret stops here: the field is cleared and nothing is looked up.
 */

export type CheckPlan =
  | { action: "refuse"; field: "" }
  | { action: "empty" }
  | { action: "invalid"; badAddress: boolean }
  | { action: "lookup"; kind: "address"; address: `0x${string}` }
  | { action: "lookup"; kind: "ens"; name: string };

export function planCheck(raw: string, isSecret: (value: string) => boolean): CheckPlan {
  if (isSecret(raw)) return { action: "refuse", field: "" };
  const parsed = parseInput(raw);
  if (parsed.type === "empty") return { action: "empty" };
  if (parsed.type === "invalid") {
    return {
      action: "invalid",
      badAddress: raw.trim().toLowerCase().startsWith("0x"),
    };
  }
  if (parsed.type === "ens") return { action: "lookup", kind: "ens", name: parsed.name };
  return { action: "lookup", kind: "address", address: parsed.address };
}

/**
 * Run a lookup only when the plan says the paste is a public address or name.
 * The lookup function is the only place a network call is allowed.
 */
export async function startCheck<T>(
  raw: string,
  isSecret: (value: string) => boolean,
  lookup: (plan: Extract<CheckPlan, { action: "lookup" }>) => Promise<T>,
): Promise<Exclude<CheckPlan, { action: "lookup" }> | { action: "lookup"; value: T }> {
  const plan = planCheck(raw, isSecret);
  if (plan.action !== "lookup") return plan;
  return { action: "lookup", value: await lookup(plan) };
}

/** Drop `address` from a page URL. The secret must not stay in the address bar. */
export function urlWithoutAddressParam(href: string): string {
  const url = new URL(href);
  url.searchParams.delete("address");
  return `${url.pathname}${url.search}${url.hash}`;
}
