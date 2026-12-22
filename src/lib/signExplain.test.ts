import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en } from "../i18n/messages/en";
import { homeClientPayload } from "../i18n/slices";
import { checkScam } from "./scamCheck";
import {
  AMOUNT_UNLIMITED,
  FAR_DEADLINE,
  MAX_UINT256,
  SIGN_EXAMPLES,
  UNLIMITED_FLOOR,
  explainSign,
  refuseSignPaste,
  type SignResult,
} from "./signExplain";

const SEED =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const BARE_KEY = "ab".repeat(32);
const BLIND = `0x${"cd".repeat(32)}`;
const SPENDER = "0x1111111111111111111111111111111111111111";

function word(value: string | bigint): string {
  if (typeof value === "bigint") return value.toString(16).padStart(64, "0");
  return value.replace(/^0x/, "").toLowerCase().padStart(64, "0");
}

function call(selector: string, ...words: Array<string | bigint>): string {
  return `0x${selector}${words.map(word).join("")}`;
}

function explained(result: SignResult) {
  expect(result.kind).toBe("explained");
  if (result.kind !== "explained") throw new Error("expected an explanation");
  return result;
}

function assertNeverSafe(result: SignResult) {
  const blob = JSON.stringify(result).toLowerCase();
  expect(blob).not.toMatch(/\bsafe\b/);
  expect(blob).not.toMatch(/\bverified\b/);
}

describe("before you sign refuses secrets", () => {
  it("refuses a 12-word and a 24-word seed phrase", () => {
    expect(refuseSignPaste(SEED)).toBe(true);
    expect(explainSign(SEED)).toEqual({ kind: "secret" });
    const twentyFour = `${SEED} ${SEED}`;
    expect(explainSign(twentyFour)).toEqual({ kind: "secret" });
  });

  it("refuses a 64-hex private key written without 0x, and clears nothing else", () => {
    expect(explainSign(BARE_KEY)).toEqual({ kind: "secret" });
    expect(explainSign(`please hold ${BARE_KEY}`)).toEqual({ kind: "secret" });
    expect(refuseSignPaste(SPENDER)).toBe(false);
  });

  it("keeps the message checker treating a 0x private key as a secret", () => {
    expect(checkScam(`0x${BARE_KEY}`)).toEqual({ kind: "secret" });
  });
});

describe("before you sign decodes calldata", () => {
  it("flags an unlimited approve and names the spender", () => {
    const result = explained(explainSign(SIGN_EXAMPLES.unlimitedApprove));
    expect(result.summary).toBe("approveUnlimited");
    expect(result.tone).toBe("high");
    expect(result.flags).toContain("unlimited");
    expect(result.facts).toEqual(
      expect.arrayContaining([
        { code: "spender", value: SPENDER },
        { code: "amount", value: AMOUNT_UNLIMITED },
      ]),
    );
    assertNeverSafe(result);
  });

  it("treats an amount at or above 2^128 as unlimited, and a smaller amount as limited", () => {
    const unlimited = explained(explainSign(call("095ea7b3", SPENDER, UNLIMITED_FLOOR)));
    expect(unlimited.summary).toBe("approveUnlimited");
    const limited = explained(explainSign(call("095ea7b3", SPENDER, UNLIMITED_FLOOR - 1n)));
    expect(limited.summary).toBe("approveLimited");
    expect(limited.tone).toBe("caution");
    expect(limited.flags).not.toContain("unlimited");
  });

  it("calls an approve of zero a revoke", () => {
    const result = explained(explainSign(call("095ea7b3", SPENDER, 0n)));
    expect(result.summary).toBe("approveRevoke");
    expect(result.tone).toBe("note");
    expect(result.facts).toEqual(
      expect.arrayContaining([{ code: "amount", value: "0" }]),
    );
  });

  it("flags an unlimited increaseAllowance", () => {
    const result = explained(explainSign(call("39509351", SPENDER, MAX_UINT256)));
    expect(result.summary).toBe("increaseUnlimited");
    expect(result.tone).toBe("high");
  });

  it("warns when setApprovalForAll is true and notes when it is false", () => {
    const on = explained(explainSign(SIGN_EXAMPLES.nftAll));
    expect(on.summary).toBe("nftOn");
    expect(on.tone).toBe("high");
    expect(on.facts).toEqual(
      expect.arrayContaining([{ code: "operator", value: "0x2222222222222222222222222222222222222222" }]),
    );
    const off = explained(explainSign(call("a22cb465", "0x2222222222222222222222222222222222222222", 0n)));
    expect(off.summary).toBe("nftOff");
    expect(off.tone).toBe("note");
  });

  it("names who receives a transfer and a transferFrom", () => {
    const transfer = explained(
      explainSign(call("a9059cbb", "0x5555555555555555555555555555555555555555", 25n)),
    );
    expect(transfer.summary).toBe("transfer");
    expect(transfer.facts).toEqual(
      expect.arrayContaining([
        { code: "recipient", value: "0x5555555555555555555555555555555555555555" },
        { code: "amount", value: "25" },
      ]),
    );
    const moved = explained(
      explainSign(
        call(
          "23b872dd",
          "0x4444444444444444444444444444444444444444",
          "0x5555555555555555555555555555555555555555",
          9n,
        ),
      ),
    );
    expect(moved.summary).toBe("transferFrom");
    expect(moved.facts).toEqual(
      expect.arrayContaining([
        { code: "from", value: "0x4444444444444444444444444444444444444444" },
        { code: "recipient", value: "0x5555555555555555555555555555555555555555" },
      ]),
    );
  });

  it("explains an on-chain permit, including an unlimited amount and a far deadline", () => {
    const result = explained(
      explainSign(
        call(
          "d505accf",
          "0x4444444444444444444444444444444444444444",
          SPENDER,
          MAX_UINT256,
          FAR_DEADLINE,
          27n,
          1n,
          2n,
        ),
      ),
    );
    expect(result.summary).toBe("permitUnlimited");
    expect(result.tone).toBe("high");
    expect(result.flags).toEqual(expect.arrayContaining(["offChain", "unlimited", "farDeadline"]));
    expect(result.facts).toEqual(expect.arrayContaining([{ code: "spender", value: SPENDER }]));
  });

  it("warns strongly about a raw 32-byte hash and an eth_sign request", () => {
    expect(BLIND).toHaveLength(66);
    const hash = explained(explainSign(BLIND));
    expect(hash.summary).toBe("blind");
    expect(hash.tone).toBe("high");
    const wrapped = explained(
      explainSign(JSON.stringify({ method: "eth_sign", params: [SPENDER, BLIND] })),
    );
    expect(wrapped.summary).toBe("blind");
    assertNeverSafe(hash);
  });

  it("shows the selector when the contract action is unknown", () => {
    const result = explained(explainSign(`0xdeadbeef${word(1n)}`));
    expect(result.summary).toBe("unknown");
    expect(result.tone).toBe("caution");
    expect(result.facts).toEqual([{ code: "selector", value: "0xdeadbeef" }]);
  });

  it("reads calldata pasted inside a wallet prompt", () => {
    const result = explained(
      explainSign(`Please approve this request\n${SIGN_EXAMPLES.unlimitedApprove}`),
    );
    expect(result.summary).toBe("approveUnlimited");
  });
});

describe("before you sign reads typed data", () => {
  it("explains the example Permit and flags the unlimited amount and far deadline", () => {
    const result = explained(explainSign(SIGN_EXAMPLES.permit));
    expect(result.summary).toBe("permitUnlimited");
    expect(result.tone).toBe("high");
    expect(result.flags).toEqual(
      expect.arrayContaining(["offChain", "unlimited", "farDeadline"]),
    );
    expect(result.facts).toEqual(
      expect.arrayContaining([
        { code: "domain", value: "Example Token" },
        { code: "contract", value: "0x3333333333333333333333333333333333333333" },
        { code: "type", value: "Permit" },
        { code: "spender", value: SPENDER },
      ]),
    );
    assertNeverSafe(result);
  });

  it("reads Permit2 PermitSingle, PermitBatch, and PermitTransferFrom", () => {
    const single = explained(
      explainSign(
        JSON.stringify({
          primaryType: "PermitSingle",
          domain: { name: "Permit2", verifyingContract: SPENDER },
          message: {
            details: { token: SPENDER, amount: "5", expiration: "2000000000", nonce: 0 },
            spender: SPENDER,
            sigDeadline: "2000000000",
          },
        }),
      ),
    );
    expect(single.summary).toBe("permit");
    expect(single.facts).toEqual(
      expect.arrayContaining([
        { code: "type", value: "PermitSingle" },
        { code: "spender", value: SPENDER },
        { code: "amount", value: "5" },
      ]),
    );
    expect(single.flags).toContain("offChain");
    expect(single.flags).not.toContain("missingDeadline");

    const batch = explained(
      explainSign(
        JSON.stringify({
          primaryType: "PermitBatch",
          domain: { name: "Permit2", verifyingContract: SPENDER },
          message: {
            details: [
              { token: SPENDER, amount: MAX_UINT256.toString(), expiration: "0", nonce: 0 },
            ],
            spender: SPENDER,
            sigDeadline: "2000000000",
          },
        }),
      ),
    );
    expect(batch.summary).toBe("permitUnlimited");
    expect(batch.flags).toContain("unlimited");

    const transfer = explained(
      explainSign(
        JSON.stringify({
          primaryType: "PermitTransferFrom",
          domain: { name: "Permit2", verifyingContract: SPENDER },
          message: {
            permitted: { token: SPENDER, amount: "12" },
            spender: SPENDER,
            nonce: 1,
            deadline: "2000000000",
          },
        }),
      ),
    );
    expect(transfer.summary).toBe("permit");
    expect(transfer.facts).toEqual(
      expect.arrayContaining([
        { code: "type", value: "PermitTransferFrom" },
        { code: "amount", value: "12" },
        { code: "spender", value: SPENDER },
      ]),
    );
  });

  it("reads a Seaport OrderComponents signature", () => {
    const result = explained(
      explainSign(
        JSON.stringify({
          primaryType: "OrderComponents",
          domain: {
            name: "Seaport",
            verifyingContract: "0x0000000000000068f116a894984e2db1123eb395",
          },
          message: {
            offerer: "0x4444444444444444444444444444444444444444",
            offer: [{ itemType: 2, token: SPENDER, startAmount: "1", endAmount: "1" }],
            consideration: [],
            endTime: "2000000000",
          },
        }),
      ),
    );
    expect(result.summary).toBe("typedData");
    expect(result.facts).toEqual(
      expect.arrayContaining([
        { code: "type", value: "OrderComponents" },
        { code: "domain", value: "Seaport" },
        { code: "from", value: "0x4444444444444444444444444444444444444444" },
        { code: "amount", value: "1" },
      ]),
    );
    expect(result.flags).toContain("offChain");
  });

  it("reads typed data wrapped as eth_signTypedData_v4", () => {
    const result = explained(
      explainSign(
        JSON.stringify({
          method: "eth_signTypedData_v4",
          params: [SPENDER, SIGN_EXAMPLES.permit],
        }),
      ),
    );
    expect(result.summary).toBe("permitUnlimited");
  });

  it("flags a missing deadline on generic typed data", () => {
    const result = explained(
      explainSign(
        JSON.stringify({
          primaryType: "Mail",
          domain: { name: "Example", verifyingContract: SPENDER },
          message: { contents: "hello" },
        }),
      ),
    );
    expect(result.summary).toBe("typedData");
    expect(result.tone).toBe("high");
    expect(result.flags).toEqual(expect.arrayContaining(["offChain", "missingDeadline"]));
  });

  it("refuses malformed JSON without throwing", () => {
    expect(explainSign("{not json")).toEqual({ kind: "malformed" });
    expect(explainSign("[1,")).toEqual({ kind: "malformed" });
  });
});

describe("the signing check stays local and never says safe", () => {
  it("has no network, no storage, and no wallet library", () => {
    const source = readFileSync(new URL("./signExplain.ts", import.meta.url), "utf8");
    const ui = readFileSync(new URL("../components/SignChecker.tsx", import.meta.url), "utf8");
    for (const file of [source, ui]) {
      expect(file).not.toMatch(/\bfetch\s*\(/);
      expect(file).not.toContain("XMLHttpRequest");
      expect(file).not.toContain("localStorage");
      expect(file).not.toContain("sessionStorage");
      expect(file).not.toContain("document.cookie");
      expect(file).not.toContain('from "viem"');
      expect(file).not.toContain("ethers");
    }
    expect(ui).toContain("refuseSignPaste");
    expect(ui).toContain("arriveEmpty");
    expect(ui).toContain("clearBox");
    expect(ui).toContain('autoComplete="off"');
    expect(ui).toContain("pageshow");
    expect(ui).toContain("exampleNote");
    expect(ui).toContain("clearButton");
  });

  it("keeps every English signing sentence free of a safe or verified verdict", () => {
    const blob = JSON.stringify(en.scam).toLowerCase();
    expect(blob).not.toMatch(/\bsafe\b/);
    expect(blob).not.toMatch(/\bverified\b/);
    expect(en.scam.sign.summaries.approveUnlimited).toContain("ALL");
    expect(en.scam.sign.summaries.approveRevoke.toLowerCase()).toContain("revoke");
    expect(en.scam.sign.summaries.nftOn).toContain("EVERY");
    expect(en.scam.sign.summaries.blind.toLowerCase()).toContain("almost anything");
    expect(en.scam.sign.summaries.unknown.toLowerCase()).toContain("don't sign");
    expect(en.scam.sign.high).toBe("High risk.");
    expect(en.scam.sign.caution).toBe("Caution.");
    expect(en.scam.sign.unlimitedAmount).toBe("Unlimited (all of this token)");
    expect(JSON.stringify(explainSign(SIGN_EXAMPLES.unlimitedApprove))).not.toContain(
      MAX_UINT256.toString(),
    );
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(css).toMatch(/textarea\.checker-input\s*\{[^}]*border-radius:\s*var\(--radius\)/);
    expect(css).toMatch(/textarea\.checker-input\s*\{[^}]*flex:\s*0 0 auto/);
    const payload = JSON.stringify(homeClientPayload(en));
    expect(payload).not.toContain(en.scam.sign.title);
    expect(payload).not.toContain(en.scam.sign.summaries.approveUnlimited);
  });
});
