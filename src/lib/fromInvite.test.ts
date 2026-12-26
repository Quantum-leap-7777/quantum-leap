import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  FROM_NAME_MAX,
  buildFromInviteUrl,
  parseFromHash,
  sanitizeFromName,
  welcomeText,
} from "./fromInvite";
import { fromInviteBootScript } from "./fromInviteBoot";

describe("invite name sanitizer", () => {
  it("keeps ordinary first names and nicknames", () => {
    expect(sanitizeFromName("Alex")).toBe("Alex");
    expect(sanitizeFromName("  Mary   Jane  ")).toBe("Mary Jane");
    expect(sanitizeFromName("O'Brien")).toBe("O'Brien");
    expect(sanitizeFromName("Jean-Luc")).toBe("Jean-Luc");
    expect(parseFromHash("#from=Alex")).toBe("Alex");
    expect(parseFromHash("from=Alex")).toBe("Alex");
  });

  it("keeps Unicode names in Arabic, Chinese, Japanese, and Hindi", () => {
    expect(sanitizeFromName("ليلى")).toBe("ليلى");
    expect(sanitizeFromName("小明")).toBe("小明");
    expect(sanitizeFromName("さくら")).toBe("さくら");
    expect(sanitizeFromName("अनन्या")).toBe("अनन्या");
    expect(parseFromHash(`#from=${encodeURIComponent("ليلى")}`)).toBe("ليلى");
    expect(parseFromHash(`#from=${encodeURIComponent("小明")}`)).toBe("小明");
    expect(parseFromHash(`#from=${encodeURIComponent("さくら")}`)).toBe("さくら");
    expect(parseFromHash(`#from=${encodeURIComponent("अनन्या")}`)).toBe("अनन्या");
  });

  it("ignores XSS payloads, empty fragments, and special characters", () => {
    expect(sanitizeFromName("<script>alert(1)</script>")).toBeNull();
    expect(parseFromHash("#from=%3Cscript%3Ealert(1)%3C%2Fscript%3E")).toBeNull();
    expect(parseFromHash("#from=<script>alert(1)</script>")).toBeNull();
    expect(sanitizeFromName("")).toBeNull();
    expect(sanitizeFromName("   ")).toBeNull();
    expect(parseFromHash("#from=")).toBeNull();
    expect(parseFromHash("#from=%20%20")).toBeNull();
    expect(parseFromHash("#welcome")).toBeNull();
    expect(parseFromHash("")).toBeNull();
    expect(sanitizeFromName("Alex!")).toBeNull();
    expect(sanitizeFromName("Alex@home")).toBeNull();
    expect(sanitizeFromName("Alex/Bob")).toBeNull();
    expect(sanitizeFromName("Alex#1")).toBeNull();
    expect(sanitizeFromName("A".repeat(FROM_NAME_MAX + 1))).toBeNull();
    expect(sanitizeFromName("A".repeat(FROM_NAME_MAX))).toBe("A".repeat(FROM_NAME_MAX));
  });

  it("builds a fragment link from the current origin and encodes the name", () => {
    expect(buildFromInviteUrl("https://quantum-leap-7777.apps.grok.bot", "/", "Alex")).toBe(
      "https://quantum-leap-7777.apps.grok.bot/#from=Alex",
    );
    expect(buildFromInviteUrl("http://localhost:3000", "/field-guide/", "Mary Jane")).toBe(
      "http://localhost:3000/field-guide/#from=Mary%20Jane",
    );
    expect(buildFromInviteUrl("http://localhost:3000", "/", "  ")).toBe("http://localhost:3000/");
    expect(welcomeText("Shared with you by {name}.", "Alex")).toBe("Shared with you by Alex.");
  });

  it("keeps the welcome banner off the home client graph and renders names as text", () => {
    const boot = fromInviteBootScript();
    expect(boot).toContain("textContent");
    expect(boot).toContain("MutationObserver");
    expect(boot).toContain("restore");
    expect(boot).not.toContain("innerHTML");
    expect(boot).not.toContain("dangerouslySetInnerHTML");
    expect(boot).not.toContain("localStorage");
    expect(boot).not.toContain("document.cookie");
    expect(boot).not.toContain("fetch(");
    const home = readFileSync(new URL("../app/(en)/page.tsx", import.meta.url), "utf8");
    const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
    const pages = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    expect(home).not.toContain("fromInvite");
    expect(home).not.toContain("SharePage");
    expect(chrome).not.toContain("fromInvite");
    expect(pages).not.toContain("SharePage");
    expect(pages).not.toContain("ShareInviteBuilder");
  });
});
