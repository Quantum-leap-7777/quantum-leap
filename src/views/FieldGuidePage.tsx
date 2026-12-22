import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/locales";
import { headingStop } from "@/lib/headingStop";

/** Stable anchors. The same id in every language, so a shared link still lands. */
export const FIELD_AREA_IDS = ["ai", "majors", "stocks", "fx", "memes"] as const;
export const FIELD_AUDIENCE_IDS = ["people", "traders", "business"] as const;

/**
 * Plain guidance for five areas and three roles. Ordinary HTML and CSS radios,
 * so the jumps and the role filter still work when JavaScript is off.
 * The jump nav and the role filter are skipped by the reader.
 */
export function FieldGuidePage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).fieldGuide;
  const audienceTitle = Object.fromEntries(copy.audiences.map((item) => [item.id, item.title]));

  return (
    <article className="page field-guide">
      <div className="airy-panel">
        <h1>{copy.title}</h1>
        <p className="lead">
          <RichText locale={locale} text={copy.lead} />
        </p>
      </div>
      <nav className="field-jumps" aria-label={copy.areasLabel}>
        <p className="field-jump-label">{copy.areasLabel}</p>
        <ul>
          {copy.areas.map((area) => (
            <li key={area.id}>
              <a href={`#${area.id}`}>{area.short}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="airy-panel">
        <fieldset className="field-role-filter" data-read="skip">
          <legend className="field-jump-label">{copy.rolesLabel}</legend>
          <div className="field-role-pills">
            <input type="radio" name="field-role" id="field-role-all" defaultChecked />
            <label htmlFor="field-role-all">{copy.allRoles}</label>
            {copy.audiences.map((audience) => (
              <span key={audience.id} className="field-role-choice">
                <input type="radio" name="field-role" id={`field-role-${audience.id}`} />
                <label htmlFor={`field-role-${audience.id}`}>{audience.title}</label>
              </span>
            ))}
          </div>
        </fieldset>
      </div>
      {copy.areas.map((area) => (
        <section className="field-area" id={area.id} key={area.id}>
          <h2>{area.title}</h2>
          <p>
            <RichText locale={locale} text={area.lead} />
          </p>
          {area.audiences.map((audience) => (
            <section
              className={`field-audience field-audience-${audience.id}`}
              id={`${area.id}-${audience.id}`}
              key={audience.id}
            >
              <h3>{headingStop(audienceTitle[audience.id] ?? "", locale)}</h3>
              <ul>
                {audience.tips.map((tip) => (
                  <li key={tip}>
                    <RichText locale={locale} text={tip} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      ))}
      <p className="field-closing">
        <RichText locale={locale} text={copy.closing} />
      </p>
    </article>
  );
}
