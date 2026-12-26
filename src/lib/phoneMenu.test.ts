import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOCALES, localeShortCode } from "../i18n/locales";
import {
  PHONE_NAV,
  navIsCurrent,
  phoneMenuTransition,
  phoneNavLinks,
  type PhoneMenuEvent,
} from "./phoneMenu";

describe("phone menu", () => {
  it("lists every current destination, in footer order", () => {
    expect(phoneNavLinks("en").map((item) => item.href)).toEqual([
      "/",
      "/help/",
      "/check-link/",
      "/verify/",
      "/guardrails/",
      "/paths/",
      "/safety/",
      "/field-guide/",
      "/faq/",
      "/qa/",
      "/share/",
      "/about/",
      "/working-group/",
      "/tobyworld/",
    ]);
    expect(phoneNavLinks("es").map((item) => item.href)).toEqual([
      "/es/",
      "/es/help/",
      "/es/check-link/",
      "/es/verify/",
      "/es/guardrails/",
      "/es/paths/",
      "/es/safety/",
      "/es/field-guide/",
      "/es/faq/",
      "/es/qa/",
      "/es/share/",
      "/es/about/",
      "/es/working-group/",
      "/es/tobyworld/",
    ]);
    expect(PHONE_NAV.map((item) => item.id)).toEqual([
      "check",
      "help",
      "link",
      "verify",
      "guardrails",
      "paths",
      "safety",
      "field",
      "faq",
      "qa",
      "share",
      "about",
      "working",
      "tobyworld",
    ]);
  });

  it("marks the current page, including a path under Choose your path", () => {
    expect(navIsCurrent("/es/", "/es/", true)).toBe(true);
    expect(navIsCurrent("/es/faq/", "/es/", true)).toBe(false);
    expect(navIsCurrent("/paths/walk-me-through/", "/paths/", false)).toBe(true);
    expect(navIsCurrent("/faq/", "/paths/", false)).toBe(false);
    expect(navIsCurrent("/qa/", "/qa/", false)).toBe(true);
  });

  it("opens into the panel and closes back to the button", () => {
    expect(phoneMenuTransition(false, "toggle")).toEqual({ open: true, focus: "panel" });
    expect(phoneMenuTransition(true, "toggle")).toEqual({ open: false, focus: "button" });
    expect(phoneMenuTransition(true, "escape")).toEqual({ open: false, focus: "button" });
    expect(phoneMenuTransition(true, "outside")).toEqual({ open: false, focus: "button" });
  });

  it("closes on a link or a route change without pulling focus back", () => {
    for (const event of ["link", "route"] as const) {
      expect(phoneMenuTransition(true, event)).toEqual({ open: false, focus: "none" });
    }
    const idle: PhoneMenuEvent[] = ["escape", "outside", "link", "route"];
    for (const event of idle) {
      expect(phoneMenuTransition(false, event)).toEqual({ open: false, focus: "none" });
    }
  });

  it("keeps the same links in the footer for visitors without JavaScript", () => {
    const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
    const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
    expect(header).toContain("<details");
    expect(header).toContain("phoneNavLinks");
    expect(header).toContain("phoneMenuTransition");
    for (const id of PHONE_NAV.map((item) => item.id)) {
      expect(footer).toContain(`messages.nav.${id}`);
    }
  });

  it("keeps the menu and language dropdowns solid white", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    const solid = css.slice(css.indexOf("Dropdown panels stay solid white"));
    expect(solid).toContain(".phone-menu-panel");
    expect(solid).toContain(".lang-menu");
    expect(solid).toContain(".nav-more-panel");
    expect(solid).toContain("background: #ffffff");
    expect(solid).toContain("backdrop-filter: none");
  });

  it("uses a two-letter language code on the compact button", () => {
    expect(LOCALES.map((code) => localeShortCode(code))).toEqual([
      "EN",
      "ES",
      "ZH",
      "HI",
      "AR",
      "PT",
      "FR",
      "JA",
    ]);
  });
});
