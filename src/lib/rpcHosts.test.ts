import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { checkerCopy } from "../i18n/slices";
import { BASE_RPC_URL, ETH_RPC_URL } from "./chains";
import {
  BASE_RPC_URL as SOURCE_BASE_URL,
  ETH_RPC_URL as SOURCE_ETH_URL,
  hostFromRpcUrl,
  rpcServiceNote,
} from "./rpcHosts";

describe("the quick check names the services it actually calls", () => {
  it("uses one pair of addresses for the call and for the sentence", () => {
    const chains = readFileSync(new URL("./chains.ts", import.meta.url), "utf8");
    expect(chains).toContain("http(ETH_RPC_URL");
    expect(chains).toContain("http(BASE_RPC_URL");
    expect(chains).not.toContain("ethereum-rpc.publicnode.com");
    expect(chains).not.toContain("mainnet.base.org");
    expect(ETH_RPC_URL).toBe(SOURCE_ETH_URL);
    expect(BASE_RPC_URL).toBe(SOURCE_BASE_URL);
    expect(hostFromRpcUrl(ETH_RPC_URL)).toBe("ethereum-rpc.publicnode.com");
    expect(hostFromRpcUrl(BASE_RPC_URL)).toBe("mainnet.base.org");
  });

  it("shows those hosts in every language, from the same addresses", () => {
    for (const locale of LOCALES) {
      const template = MESSAGES[locale].checker.rpcNote;
      expect(template.indexOf("{ethHost}"), locale).toBeGreaterThanOrEqual(0);
      expect(template.indexOf("{ethHost}"), locale).toBeLessThan(
        template.indexOf("{baseHost}"),
      );
      const shown = rpcServiceNote(template);
      const copy = checkerCopy(MESSAGES[locale]);
      expect(shown, locale).toContain(hostFromRpcUrl(ETH_RPC_URL));
      expect(shown, locale).toContain(hostFromRpcUrl(BASE_RPC_URL));
      expect(shown, locale).not.toContain("{ethHost}");
      expect(copy.checker.rpcNote, locale).toBe(template);
      expect(copy.ethHost, locale).toBe(hostFromRpcUrl(ETH_RPC_URL));
      expect(copy.baseHost, locale).toBe(hostFromRpcUrl(BASE_RPC_URL));
      expect(rpcServiceNote(copy.checker.rpcNote, `https://${copy.ethHost}`, `https://${copy.baseHost}`), locale).toBe(shown);
    }
  });

  it("keeps the English sentence plain and exact", () => {
    const shown = rpcServiceNote(MESSAGES.en.checker.rpcNote);
    expect(shown).toBe(
      "To check, we ask two public services, ethereum-rpc.publicnode.com and mainnet.base.org, about this address. Only the public address is sent. Nothing is saved.",
    );
  });
});
