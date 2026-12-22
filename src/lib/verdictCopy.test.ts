import { describe, expect, it } from "vitest";
import { VERDICT_LABELS, FRESH_VERDICT_LIMITATION } from "./agent";
import { FRESH_CHAIN_BADGE, FRESH_VERDICT } from "./verdictCopy";

describe("fresh verdict copy", () => {
  it("says the key is not visible on Ethereum or Base, and that this is okay", () => {
    expect(FRESH_VERDICT.title).toMatch(/not visible on Ethereum or Base/i);
    expect(FRESH_VERDICT.summary).toMatch(/Ethereum or Base/);
    expect(FRESH_VERDICT.summary).toMatch(/another network/i);
    expect(FRESH_VERDICT.summary).toMatch(/signed a message or an approval/i);
    expect(FRESH_VERDICT.summary).toMatch(/That is okay/);
    expect(FRESH_VERDICT.summary).toMatch(/Exposed does not mean broken/);
  });

  it("does not claim the key is hidden everywhere", () => {
    expect(FRESH_VERDICT.title.toLowerCase()).not.toContain("hasn't revealed");
    expect(FRESH_VERDICT.summary.toLowerCase()).not.toContain("still hidden behind");
  });

  it("keeps the chain badge local to the network that was checked", () => {
    expect(FRESH_CHAIN_BADGE).toBe("Not sent here.");
  });

  it("matches the agent label and states the check's limit", () => {
    expect(VERDICT_LABELS.fresh).toMatch(/Ethereum or Base/);
    expect(FRESH_VERDICT_LIMITATION).toMatch(/EIP-2612/);
    expect(FRESH_VERDICT_LIMITATION).toMatch(/Permit2/);
    expect(FRESH_VERDICT_LIMITATION).toMatch(/public key/);
  });
});
