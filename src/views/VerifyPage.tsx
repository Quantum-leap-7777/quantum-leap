import { VerifyChecker } from "@/components/VerifyChecker";
import { getMessages } from "@/i18n/messages";
import { pathForLocale, type Locale } from "@/i18n/locales";

/** The guide is ordinary HTML, so it stays on the page when JavaScript is off. */
export function VerifyPage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).verify;
  const secretHref = pathForLocale("/help/#recovery-words", locale);
  return (
    <article className="page verify-page">
      <h1>{copy.title}</h1>
      <p className="lead">{copy.lead}</p>
      <VerifyChecker copy={copy} secretHref={secretHref} />
      <noscript>
        <p className="checker-noscript">{copy.noscript}</p>
      </noscript>
      <h2>{copy.guideTitle}</h2>
      {copy.guide.map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          <p>{section.body}</p>
        </section>
      ))}
      <h3>{copy.checklistTitle}</h3>
      <ul className="scam-checklist">
        {copy.checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>{copy.caveat}</p>
    </article>
  );
}
