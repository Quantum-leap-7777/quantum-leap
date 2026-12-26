import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const PUBLIC_REPO = "https://github.com/Quantum-leap-7777/quantum-leap";

describe("NotifySignup repository link", () => {
  it("points visitors at the public GitHub repository used by the footer", () => {
    const footer = readFileSync(new URL("./SiteFooter.tsx", import.meta.url), "utf8");
    const signup = readFileSync(new URL("./NotifySignup.tsx", import.meta.url), "utf8");
    expect(footer).toContain(`const REPO_URL = "${PUBLIC_REPO}"`);
    expect(signup).toContain(`const REPO_URL = "${PUBLIC_REPO}"`);
    expect(signup).toContain("href={REPO_URL}");
    expect(signup).not.toContain("origin.cursor.com");
    expect(footer).not.toContain("origin.cursor.com");
  });
});
