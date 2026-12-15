"use client";

import { usePathname } from "next/navigation";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { localeFromPath } from "@/i18n/locales";

export function ComingSoon({
  title,
  lead,
  features,
}: {
  title: string;
  lead: string;
  features: string[];
}) {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  const copy = getMessages(locale).paths.coming;

  return (
    <article className="page">
      <p className="soon-banner">{copy.banner}</p>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>

      <section className="content-section">
        <h2>{copy.willDo}</h2>
        <ul>
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>

      <section className="content-section">
        <h2>{copy.timelineTitle}</h2>
        <ol className="timeline">
          <li>
            <span className="when">{copy.when1}</span>
            {copy.when1body}
          </li>
          <li>
            <span className="when">{copy.when2}</span>
            {copy.when2body}
          </li>
        </ol>
        <div className="callout warn">
          <p>
            <strong>{copy.datesTitle}.</strong>{" "}
            <RichText locale={locale} text={copy.datesBody} />
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>{copy.todayTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.todayBody} />
        </p>
      </section>
    </article>
  );
}
