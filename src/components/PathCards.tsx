"use client";

import Link from "next/link";
import { KeepLabels } from "@/i18n/keepLabels";
import { useMessages } from "@/i18n/MessagesProvider";
import type { PathCardCopy } from "@/i18n/slices";
import { pathForLocale } from "@/i18n/locales";
import { PATHS } from "@/lib/paths";

const CARD_KEY = {
  "do-it-myself": "doItMyself",
  "walk-me-through": "walk",
  "keep-me-safe": "keep",
  "bring-someone": "bring",
  organizations: "org",
} as const;

export function PathCards({ cards, statusLive, statusGuide }: PathCardCopy) {
  const { locale } = useMessages();

  return (
    <div className="card-grid path-grid">
      {PATHS.map((path) => {
        const card = cards[CARD_KEY[path.slug as keyof typeof CARD_KEY]];
        const href = pathForLocale(`/paths/${path.slug}/`, locale);
        const ready = path.status === "live";
        return (
          <Link key={path.slug} href={href} className="path-card">
            <span className={`status-badge ${ready ? "live" : "guide"}`}>
              <KeepLabels locale={locale} text={ready ? statusLive : statusGuide} />
            </span>
            <h2>
              <KeepLabels locale={locale} text={card.title} />
            </h2>
            <p>
              <KeepLabels locale={locale} text={card.tagline} />
            </p>
            <span className="path-cta" aria-hidden="true">
              <KeepLabels locale={locale} text={card.cta} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
