"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getMessages } from "@/i18n/messages";
import { localeFromPath, pathForLocale } from "@/i18n/locales";
import { PATHS } from "@/lib/paths";

const CARD_KEY = {
  "do-it-myself": "doItMyself",
  "walk-me-through": "walk",
  "keep-me-safe": "keep",
  "bring-someone": "bring",
  organizations: "org",
} as const;

export function PathCards() {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  const messages = getMessages(locale);

  return (
    <div className="card-grid path-grid">
      {PATHS.map((path) => {
        const card = messages.paths.cards[CARD_KEY[path.slug as keyof typeof CARD_KEY]];
        const href = pathForLocale(`/paths/${path.slug}/`, locale);
        return (
          <Link key={path.slug} href={href} className="path-card">
            <span className={`status-badge ${path.status === "live" ? "live" : "soon"}`}>
              {path.status === "live" ? messages.paths.statusLive : messages.paths.statusSoon}
            </span>
            <h3>{card.title}</h3>
            <p>{card.tagline}</p>
            <span className="path-cta" aria-hidden="true">
              {card.cta}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
