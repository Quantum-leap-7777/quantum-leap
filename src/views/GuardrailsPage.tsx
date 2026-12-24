import { GuardrailsSimulator } from "@/components/GuardrailsSimulator";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { pathForLocale, type Locale } from "@/i18n/locales";

/** The guide and the blueprint are ordinary HTML, so they stay when JavaScript is off. */
export function GuardrailsPage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).guardrails;
  const secretHref = pathForLocale("/help/#recovery-words", locale);
  return (
    <article className="page guardrails-page">
      <div className="airy-panel">
        <h1>{copy.title}</h1>
        <p className="lead">
          <RichText locale={locale} text={copy.lead} />
        </p>
        <p>
          <RichText locale={locale} text={copy.practiceNote} />
        </p>
      </div>
      <div className="airy-panel">
        <h2>{copy.practiceTitle}</h2>
        <ol className="scam-steps">
          {copy.steps.map((step) => (
            <li key={step}>
              <RichText locale={locale} text={step} />
            </li>
          ))}
        </ol>
        <GuardrailsSimulator copy={copy} locale={locale} secretHref={secretHref} />
        <noscript>
          <p className="checker-noscript">{copy.noscript}</p>
        </noscript>
      </div>
      <section className="airy-panel">
        <h2>{copy.guideTitle}</h2>
        {copy.guide.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <p>
              <RichText locale={locale} text={section.body} />
            </p>
          </section>
        ))}
      </section>
      <section className="airy-panel">
        <h2>{copy.blueprintTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.blueprintLead} />
        </p>
        {copy.blueprint.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <p>
              <RichText locale={locale} text={section.body} />
            </p>
          </section>
        ))}
        <p>
          <RichText locale={locale} text={copy.closing} />
        </p>
      </section>
    </article>
  );
}
