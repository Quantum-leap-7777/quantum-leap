import { isHomePath, pathForLocale, type Locale } from "../i18n/locales";

/** Phone nav, in the same order as the footer links. */
export const PHONE_NAV = [
  { id: "check", path: "/", home: true },
  { id: "help", path: "/help/", home: false },
  { id: "link", path: "/check-link/", home: false },
  { id: "verify", path: "/verify/", home: false },
  { id: "guardrails", path: "/guardrails/", home: false },
  { id: "paths", path: "/paths/", home: false },
  { id: "safety", path: "/safety/", home: false },
  { id: "field", path: "/field-guide/", home: false },
  { id: "faq", path: "/faq/", home: false },
  { id: "qa", path: "/qa/", home: false },
  { id: "share", path: "/share/", home: false },
  { id: "about", path: "/about/", home: false },
  { id: "working", path: "/working-group/", home: false },
  { id: "tobyworld", path: "/tobyworld/", home: false },
] as const;

export type PhoneNavId = (typeof PHONE_NAV)[number]["id"];

export function phoneNavLinks(locale: Locale) {
  return PHONE_NAV.map((item) => ({
    id: item.id,
    home: item.home,
    href: pathForLocale(item.path, locale),
  }));
}

export function navIsCurrent(pathname: string, href: string, home: boolean): boolean {
  if (home) return isHomePath(pathname);
  return pathname === href || pathname.startsWith(href);
}

export type PhoneMenuEvent = "toggle" | "escape" | "outside" | "link" | "route";

/**
 * Opening moves focus into the panel. Escape and an outside tap close it
 * and return focus to the button. A link or a route change closes it
 * without pulling focus back.
 */
export function phoneMenuTransition(
  open: boolean,
  event: PhoneMenuEvent,
): { open: boolean; focus: "button" | "panel" | "none" } {
  if (event === "toggle") {
    return open ? { open: false, focus: "button" } : { open: true, focus: "panel" };
  }
  if (!open) return { open: false, focus: "none" };
  if (event === "escape" || event === "outside") return { open: false, focus: "button" };
  return { open: false, focus: "none" };
}
