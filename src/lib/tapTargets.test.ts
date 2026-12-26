import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("phone tap targets", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const phone = css.slice(css.indexOf("Phone tap targets"));

  it("gives menus, samples, toggles, and footer links a 48px box on phones", () => {
    expect(phone.startsWith("Phone tap targets")).toBe(true);
    expect(phone).toContain("@media (max-width: 640px)");
    for (const selector of [
      ".phone-menu-button",
      ".lang-button",
      ".phone-menu-panel a",
      ".lang-menu a",
      ".sample-chip",
      ".explainer summary",
      ".machine-json summary",
      ".walk-step-jump",
      ".site-footer ul a",
      ".member-list a",
      ".official-links a",
      ".contract-copy .button",
      ".skip-link",
      ".welcome-skip",
      ".help-jumps a",
      ".field-jumps a",
      ".field-role-filter label",
      ".checker-secret a",
      ".scam-check .button",
      ".verify-check .button",
      ".hero p > a:only-child",
      ".read-aloud-play",
      ".read-aloud-stop",
      ".read-aloud-speed",
    ]) {
      expect(phone, selector).toContain(selector);
    }
    expect(phone).toContain("min-width: 48px");
    expect(phone).toContain("min-height: 48px");
    expect(phone).not.toContain("44px");
  });

  it("keeps at least 8px between neighboring controls", () => {
    expect(phone).toContain("gap: 0.5rem");
    for (const group of [
      ".header-tools",
      ".phone-menu-panel nav",
      ".lang-menu [role=\"listbox\"]",
      ".site-footer ul",
      ".member-list",
      ".official-links",
      ".walk-progress ol",
      ".help-jumps ul",
      ".field-jumps ul",
      ".field-role-pills",
      ".scam-check",
      ".scam-actions",
      ".verify-check",
      ".sign-examples",
    ]) {
      expect(phone, group).toContain(group);
    }
    expect(css).toContain(".checker-samples-row");
    expect(css).toMatch(/\.welcome-controls\s*\{[^}]*gap:\s*0\.75rem/);
    expect(css).toMatch(/\.read-aloud\s*\{[^}]*gap:\s*0\.5rem/);
  });
});
