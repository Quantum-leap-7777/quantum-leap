import { looksLikeSeedPhrase } from "./secrets";
import { checkScam, type Finding } from "./scamCheck";

/**
 * Reads a pasted signing request on this device only.
 * No network, no storage, and no verdict that a request is okay to sign.
 * A seed phrase, or a 64-hex private key written without 0x, is refused.
 * A lone 0x plus 64 hex characters is treated as a blind-sign hash, because
 * that is the shape wallets use for eth_sign. The warning still says that a
 * private key must never be pasted, and that nothing was sent.
 */

export const UNLIMITED_FLOOR = 1n << 128n;
/** Fact value used in place of a huge integer, so the page can show a plain label. */
export const AMOUNT_UNLIMITED = "unlimited";
export const MAX_UINT256 = (1n << 256n) - 1n;
/** 1 January 2100, 00:00 UTC. A fixed line, so the check does not depend on today. */
export const FAR_DEADLINE = 4102444800n;

export type SignTone = "high" | "caution" | "note";

export type SignSummary =
  | "approveUnlimited"
  | "approveRevoke"
  | "approveLimited"
  | "increaseUnlimited"
  | "increaseZero"
  | "increaseLimited"
  | "nftOn"
  | "nftOff"
  | "transfer"
  | "transferFrom"
  | "permit"
  | "permitUnlimited"
  | "typedData"
  | "blind"
  | "unknown"
  | "incomplete"
  | "messageSign"
  | "notSigning";

export type SignFactCode =
  | "spender"
  | "operator"
  | "recipient"
  | "from"
  | "amount"
  | "deadline"
  | "domain"
  | "contract"
  | "type"
  | "selector"
  | "message";

export type SignFlag = "unlimited" | "farDeadline" | "missingDeadline" | "offChain";

export type SignFact = {
  code: SignFactCode;
  value: string;
};

export type SignResult =
  | { kind: "empty" }
  | { kind: "secret" }
  | { kind: "malformed" }
  | { kind: "message"; findings: Finding[] }
  | {
      kind: "explained";
      tone: SignTone;
      summary: SignSummary;
      facts: SignFact[];
      flags: SignFlag[];
    };

const SPENDER = "0x1111111111111111111111111111111111111111";
const OPERATOR = "0x2222222222222222222222222222222222222222";
const TOKEN = "0x3333333333333333333333333333333333333333";
const OWNER = "0x4444444444444444444444444444444444444444";

function wordAddress(address: string): string {
  return address.slice(2).toLowerCase().padStart(64, "0");
}

function wordUint(value: bigint): string {
  return value.toString(16).padStart(64, "0");
}

/** Example calldata and typed data. Obviously fake addresses, marked as examples in the page. */
export const SIGN_EXAMPLES = {
  unlimitedApprove: `0x095ea7b3${wordAddress(SPENDER)}${wordUint(MAX_UINT256)}`,
  nftAll: `0xa22cb465${wordAddress(OPERATOR)}${wordUint(1n)}`,
  permit: JSON.stringify(
    {
      types: {
        EIP712Domain: [
          { name: "name", type: "string" },
          { name: "version", type: "string" },
          { name: "chainId", type: "uint256" },
          { name: "verifyingContract", type: "address" },
        ],
        Permit: [
          { name: "owner", type: "address" },
          { name: "spender", type: "address" },
          { name: "value", type: "uint256" },
          { name: "nonce", type: "uint256" },
          { name: "deadline", type: "uint256" },
        ],
      },
      primaryType: "Permit",
      domain: {
        name: "Example Token",
        version: "1",
        chainId: 1,
        verifyingContract: TOKEN,
      },
      message: {
        owner: OWNER,
        spender: SPENDER,
        value: MAX_UINT256.toString(),
        nonce: 0,
        deadline: FAR_DEADLINE.toString(),
      },
    },
    null,
    2,
  ),
} as const;

const SELECTORS: Record<string, string> = {
  "095ea7b3": "approve",
  "39509351": "increaseAllowance",
  a22cb465: "setApprovalForAll",
  a9059cbb: "transfer",
  "23b872dd": "transferFrom",
  d505accf: "permit",
};

export function refuseSignPaste(raw: string): boolean {
  const text = raw.trim();
  if (!text) return false;
  if (looksLikeSeedPhrase(text)) return true;
  return hasBarePrivateKey(text);
}

export function explainSign(raw: string): SignResult {
  const text = raw.trim();
  if (!text) return { kind: "empty" };
  if (refuseSignPaste(text)) return { kind: "secret" };

  if (text.startsWith("{") || text.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { kind: "malformed" };
    }
    const explained = explainJson(parsed);
    if (explained) return explained;
    return explainedText(text);
  }

  const hex = longestHex(text);
  if (hex && (hex.length >= 10 || onlyHex(text))) return explainHex(hex);
  if (/\beth_sign\b/i.test(text) && !/eth_signTypedData/i.test(text)) {
    return blindResult();
  }
  return explainedText(text);
}

function explainedText(text: string): SignResult {
  const scanned = checkScam(text);
  if (scanned.kind === "warnings") return { kind: "message", findings: scanned.findings };
  return {
    kind: "explained",
    tone: "caution",
    summary: "notSigning",
    facts: [],
    flags: [],
  };
}

function explainJson(parsed: unknown): SignResult | null {
  const envelope = unwrapEnvelope(parsed);
  if (!envelope) return null;
  if (envelope.method === "eth_sign") {
    const hash = envelope.params.find((item) => typeof item === "string" && isBlindHash(item));
    if (typeof hash === "string") return blindResult();
    return blindResult();
  }
  if (envelope.method === "personal_sign") {
    const message = envelope.params.find((item) => typeof item === "string" && !isAddress(item));
    if (typeof message === "string" && isBlindHash(message)) return blindResult();
    if (typeof message === "string" && message.length > 0) {
      return {
        kind: "explained",
        tone: "caution",
        summary: "messageSign",
        facts: [{ code: "message", value: clip(message) }],
        flags: [],
      };
    }
  }
  if (envelope.typed) return explainTyped(envelope.typed);
  return null;
}

function unwrapEnvelope(parsed: unknown): {
  method: string;
  params: unknown[];
  typed: Record<string, unknown> | null;
} | null {
  if (Array.isArray(parsed)) {
    const typed = parsed.map(asTyped).find((item) => item !== null) ?? null;
    if (typed) return { method: "", params: parsed, typed };
    return null;
  }
  const record = asRecord(parsed);
  if (!record) return null;
  const method = typeof record.method === "string" ? record.method : "";
  const params = Array.isArray(record.params) ? record.params : [];
  if (method === "eth_sign" || method === "personal_sign") {
    return { method, params, typed: null };
  }
  const direct = asTyped(record);
  if (direct) return { method, params, typed: direct };
  for (const param of params) {
    const typed = asTyped(param);
    if (typed) return { method, params, typed };
  }
  return method ? { method, params, typed: null } : null;
}

function asTyped(value: unknown): Record<string, unknown> | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed.startsWith("{")) return null;
    try {
      return asTyped(JSON.parse(trimmed));
    } catch {
      return null;
    }
  }
  const record = asRecord(value);
  if (!record) return null;
  if (typeof record.primaryType === "string" && asRecord(record.domain) && record.message !== undefined) {
    return record;
  }
  return null;
}

function explainTyped(typed: Record<string, unknown>): SignResult {
  const domain = asRecord(typed.domain) ?? {};
  const message = asRecord(typed.message) ?? {};
  const primaryType = typeof typed.primaryType === "string" ? typed.primaryType : "";
  const facts: SignFact[] = [];
  if (typeof domain.name === "string" && domain.name) facts.push({ code: "domain", value: domain.name });
  if (typeof domain.verifyingContract === "string" && domain.verifyingContract) {
    facts.push({ code: "contract", value: domain.verifyingContract });
  }
  if (primaryType) facts.push({ code: "type", value: primaryType });

  const spender = findAddress(message, ["spender", "operator"]);
  if (spender) facts.push({ code: "spender", value: spender });
  const offerer = findAddress(message, ["offerer"]);
  if (offerer) facts.push({ code: "from", value: offerer });

  const amount = findAmount(message);
  const flags: SignFlag[] = ["offChain"];
  if (amount !== null) {
    facts.push(amountFact(amount));
    if (isUnlimited(amount)) flags.push("unlimited");
  }

  const deadline = findDeadline(message);
  if (deadline === null || deadline === 0n) flags.push("missingDeadline");
  else {
    facts.push({ code: "deadline", value: formatDeadline(deadline) });
    if (deadline >= FAR_DEADLINE) flags.push("farDeadline");
  }

  const permitLike = /permit/i.test(primaryType);
  const unlimited = flags.includes("unlimited");
  const lasting = flags.includes("farDeadline") || flags.includes("missingDeadline");
  const summary: SignSummary = unlimited && permitLike ? "permitUnlimited" : permitLike ? "permit" : "typedData";
  const tone: SignTone = unlimited || lasting ? "high" : "caution";
  return { kind: "explained", tone, summary, facts, flags };
}

function explainHex(hex: string): SignResult {
  const body = hex.slice(2).toLowerCase();
  if (body.length === 64) return blindResult();
  if (body.length < 8 || body.length % 2 !== 0) {
    return {
      kind: "explained",
      tone: "caution",
      summary: "incomplete",
      facts: body.length >= 8 ? [{ code: "selector", value: `0x${body.slice(0, 8)}` }] : [],
      flags: [],
    };
  }
  const selector = body.slice(0, 8);
  const data = body.slice(8);
  const name = SELECTORS[selector];
  if (!name) {
    return {
      kind: "explained",
      tone: "caution",
      summary: "unknown",
      facts: [{ code: "selector", value: `0x${selector}` }],
      flags: [],
    };
  }
  const words = readWords(data);
  if (!words) {
    return {
      kind: "explained",
      tone: "caution",
      summary: "incomplete",
      facts: [{ code: "selector", value: `0x${selector}` }],
      flags: [],
    };
  }
  if (name === "approve" || name === "increaseAllowance") return explainAllowance(name, words);
  if (name === "setApprovalForAll") return explainNft(words);
  if (name === "transfer") return explainTransfer(words);
  if (name === "transferFrom") return explainTransferFrom(words);
  return explainPermitCall(words);
}

function explainAllowance(name: string, words: bigint[]): SignResult {
  if (words.length < 2) return incomplete("0x" + (name === "approve" ? "095ea7b3" : "39509351"));
  const spender = addressFromWord(words[0]);
  const amount = words[1];
  const facts: SignFact[] = [{ code: "spender", value: spender }, amountFact(amount)];
  if (name === "approve" && amount === 0n) {
    return { kind: "explained", tone: "note", summary: "approveRevoke", facts, flags: [] };
  }
  if (isUnlimited(amount)) {
    return {
      kind: "explained",
      tone: "high",
      summary: name === "approve" ? "approveUnlimited" : "increaseUnlimited",
      facts,
      flags: ["unlimited"],
    };
  }
  if (name === "increaseAllowance" && amount === 0n) {
    return { kind: "explained", tone: "note", summary: "increaseZero", facts, flags: [] };
  }
  return {
    kind: "explained",
    tone: "caution",
    summary: name === "approve" ? "approveLimited" : "increaseLimited",
    facts,
    flags: [],
  };
}

function explainNft(words: bigint[]): SignResult {
  if (words.length < 2) return incomplete("0xa22cb465");
  const facts: SignFact[] = [{ code: "operator", value: addressFromWord(words[0]) }];
  if (words[1] === 0n) {
    return { kind: "explained", tone: "note", summary: "nftOff", facts, flags: [] };
  }
  return { kind: "explained", tone: "high", summary: "nftOn", facts, flags: [] };
}

function explainTransfer(words: bigint[]): SignResult {
  if (words.length < 2) return incomplete("0xa9059cbb");
  return {
    kind: "explained",
    tone: "caution",
    summary: "transfer",
    facts: [
      { code: "recipient", value: addressFromWord(words[0]) },
      amountFact(words[1]),
    ],
    flags: [],
  };
}

function explainTransferFrom(words: bigint[]): SignResult {
  if (words.length < 3) return incomplete("0x23b872dd");
  return {
    kind: "explained",
    tone: "caution",
    summary: "transferFrom",
    facts: [
      { code: "from", value: addressFromWord(words[0]) },
      { code: "recipient", value: addressFromWord(words[1]) },
      amountFact(words[2]),
    ],
    flags: [],
  };
}

function explainPermitCall(words: bigint[]): SignResult {
  if (words.length < 4) return incomplete("0xd505accf");
  const amount = words[2];
  const deadline = words[3];
  const flags: SignFlag[] = ["offChain"];
  if (isUnlimited(amount)) flags.push("unlimited");
  if (deadline === 0n) flags.push("missingDeadline");
  else if (deadline >= FAR_DEADLINE) flags.push("farDeadline");
  const lasting = flags.includes("farDeadline") || flags.includes("missingDeadline");
  return {
    kind: "explained",
    tone: isUnlimited(amount) || lasting ? "high" : "caution",
    summary: isUnlimited(amount) ? "permitUnlimited" : "permit",
    facts: [
      { code: "from", value: addressFromWord(words[0]) },
      { code: "spender", value: addressFromWord(words[1]) },
      amountFact(amount),
      { code: "deadline", value: formatDeadline(deadline) },
    ],
    flags,
  };
}

function incomplete(selector: string): SignResult {
  return {
    kind: "explained",
    tone: "caution",
    summary: "incomplete",
    facts: [{ code: "selector", value: selector }],
    flags: [],
  };
}

function blindResult(): SignResult {
  return {
    kind: "explained",
    tone: "high",
    summary: "blind",
    facts: [],
    flags: [],
  };
}

function readWords(data: string): bigint[] | null {
  if (data.length % 64 !== 0) return null;
  const words: bigint[] = [];
  for (let index = 0; index < data.length; index += 64) {
    words.push(BigInt(`0x${data.slice(index, index + 64)}`));
  }
  return words;
}

function addressFromWord(word: bigint): string {
  return `0x${(word & ((1n << 160n) - 1n)).toString(16).padStart(40, "0")}`;
}

function isUnlimited(amount: bigint): boolean {
  return amount >= UNLIMITED_FLOOR;
}

function amountFact(amount: bigint): SignFact {
  return {
    code: "amount",
    value: isUnlimited(amount) ? AMOUNT_UNLIMITED : amount.toString(),
  };
}

function formatDeadline(value: bigint): string {
  if (value >= 1_000_000_000n && value < FAR_DEADLINE) {
    const date = new Date(Number(value) * 1000);
    if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10);
  }
  return value.toString();
}

function findAddress(message: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = message[key];
    if (typeof value === "string" && value) return value;
  }
  const details = message.details;
  if (Array.isArray(details)) {
    for (const item of details) {
      const record = asRecord(item);
      if (!record) continue;
      const nested = findAddress(record, keys);
      if (nested) return nested;
    }
  } else {
    const record = asRecord(details);
    if (record) {
      const nested = findAddress(record, keys);
      if (nested) return nested;
    }
  }
  const permitted = asRecord(message.permitted);
  if (permitted) return findAddress(permitted, keys);
  return null;
}

function findAmount(message: Record<string, unknown>): bigint | null {
  const direct = firstAmount(message, ["value", "amount"]);
  if (direct !== null) return direct;
  const details = message.details;
  if (Array.isArray(details)) {
    let found: bigint | null = null;
    for (const item of details) {
      const record = asRecord(item);
      if (!record) continue;
      const amount = firstAmount(record, ["amount", "value"]);
      if (amount === null) continue;
      if (found === null || amount > found) found = amount;
    }
    if (found !== null) return found;
  } else {
    const record = asRecord(details);
    if (record) {
      const amount = firstAmount(record, ["amount", "value"]);
      if (amount !== null) return amount;
    }
  }
  const permitted = message.permitted;
  if (Array.isArray(permitted)) {
    let found: bigint | null = null;
    for (const item of permitted) {
      const record = asRecord(item);
      if (!record) continue;
      const amount = firstAmount(record, ["amount", "value"]);
      if (amount === null) continue;
      if (found === null || amount > found) found = amount;
    }
    if (found !== null) return found;
  } else {
    const record = asRecord(permitted);
    if (record) {
      const amount = firstAmount(record, ["amount", "value"]);
      if (amount !== null) return amount;
    }
  }
  if (Array.isArray(message.offer)) {
    let found: bigint | null = null;
    for (const item of message.offer) {
      const record = asRecord(item);
      if (!record) continue;
      const amount = firstAmount(record, ["startAmount", "endAmount", "amount"]);
      if (amount === null) continue;
      if (found === null || amount > found) found = amount;
    }
    if (found !== null) return found;
  }
  return null;
}

function findDeadline(message: Record<string, unknown>): bigint | null {
  const direct = firstAmount(message, ["deadline", "expiration", "expiry", "sigDeadline", "endTime"]);
  if (direct !== null) return direct;
  const details = message.details;
  if (Array.isArray(details)) {
    for (const item of details) {
      const record = asRecord(item);
      if (!record) continue;
      const deadline = firstAmount(record, ["expiration", "deadline", "expiry"]);
      if (deadline !== null) return deadline;
    }
  } else {
    const record = asRecord(details);
    if (record) {
      const deadline = firstAmount(record, ["expiration", "deadline", "expiry"]);
      if (deadline !== null) return deadline;
    }
  }
  return null;
}

function firstAmount(record: Record<string, unknown>, keys: string[]): bigint | null {
  for (const key of keys) {
    const parsed = toBig(record[key]);
    if (parsed !== null) return parsed;
  }
  return null;
}

function toBig(value: unknown): bigint | null {
  if (typeof value === "bigint") return value;
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return BigInt(value);
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (/^\d+$/.test(text)) return BigInt(text);
  if (/^0x[0-9a-fA-F]+$/.test(text)) return BigInt(text);
  return null;
}

function longestHex(text: string): string | null {
  const matches = text.match(/0x[0-9a-fA-F]+/g);
  if (!matches || matches.length === 0) return null;
  return matches.reduce((best, item) => (item.length > best.length ? item : best));
}

function onlyHex(text: string): boolean {
  return /^0x[0-9a-fA-F]+$/.test(text.trim());
}

function isBlindHash(value: string): boolean {
  return /^0x[0-9a-fA-F]{64}$/.test(value.trim());
}

function isAddress(value: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(value.trim());
}

function hasBarePrivateKey(text: string): boolean {
  return /(?:^|[^0-9a-fA-FxX])[0-9a-fA-F]{64}(?![0-9a-fA-F])/.test(text);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function clip(value: string): string {
  return value.length > 180 ? `${value.slice(0, 180)}…` : value;
}
