import { CaptionedIntro } from "@/components/CaptionedIntro";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/locales";

/** Stable anchors. The same id in every language, so a shared link still lands. */
export const HELP_SECTION_IDS = [
  "recovery-words",
  "someone-asking",
  "scammed",
  "lost-device",
  "signed",
  "wrong-address",
] as const;

/**
 * Emergency steps as native details/summary. No client JavaScript.
 * Read aloud speaks the lead, each situation title, and an open section's steps.
 * The jump list is a nav, which the reader skips, so the titles are not spoken twice.
 */
export function HelpPage({ locale }: { locale: Locale }) {
  const help = getMessages(locale).help;
  return (
    <article className="page help-page">
      <div className="airy-panel">
        <h1>{help.title}</h1>
        <p className="lead">
          <RichText text={help.lead} locale={locale} />
        </p>
      </div>
      <nav className="help-jumps" aria-label={help.jumpLabel}>
        <p className="help-jump-label">{help.jumpLabel}</p>
        <ul>
          {help.sections.map((section, index) => {
            const id = HELP_SECTION_IDS[index];
            return (
              <li key={id}>
                <a href={`#${id}`}>{section.title}</a>
              </li>
            );
          })}
        </ul>
      </nav>
      {help.sections.map((section, index) => {
        const id = HELP_SECTION_IDS[index];
        return (
          <details className="explainer help-item" id={id} key={id}>
            <summary>{section.title}</summary>
            <div className="explainer-body">
              <ol className="help-steps">
                {section.steps.map((step) => (
                  <li key={step}>
                    <RichText text={step} locale={locale} />
                  </li>
                ))}
              </ol>
              <p className="help-reassurance">
                <RichText text={section.close} locale={locale} />
              </p>
            </div>
          </details>
        );
      })}
      <p className="help-closing">
        <RichText text={help.closing} locale={locale} />
      </p>
      <CaptionedIntro locale={locale} />
    </article>
  );
}
