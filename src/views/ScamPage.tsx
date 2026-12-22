import Link from "next/link";
import { ScamChecker } from "@/components/ScamChecker";
import { SignChecker } from "@/components/SignChecker";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { pathForLocale, type Locale } from "@/i18n/locales";
import { CHECKLIST_ORDER } from "@/lib/scamCheck";

/** The checklist and the signing notes are ordinary HTML, so they stay with JavaScript off. */
export function ScamPage({ locale }: { locale: Locale }) {
  const scam = getMessages(locale).scam;
  const helpHref = pathForLocale("/help/", locale);
  const secretHref = pathForLocale("/help/#recovery-words", locale);
  return (
    <article className="page scam-page">
      <div className="airy-panel">
        <h1>{scam.title}</h1>
        <p className="lead">
          <RichText locale={locale} text={scam.lead} />
        </p>
        <p>
          <RichText locale={locale} text={scam.fieldNote} />
        </p>
      </div>
      <section className="airy-panel">
        <h2>{scam.messageTitle}</h2>
        <ScamChecker copy={scam} helpHref={helpHref} secretHref={secretHref} />
        <noscript>
          <p className="checker-noscript">{scam.noscript}</p>
        </noscript>
      </section>
      <section className="airy-panel">
        <h2>{scam.sign.title}</h2>
        <p>
          <RichText locale={locale} text={scam.sign.lead} />
        </p>
        <SignChecker
          copy={{
            ...scam.sign,
            reasons: scam.reasons,
            clearButton: scam.clearButton,
            exampleNote: scam.exampleNote,
          }}
          secret={{
            secretTitle: scam.secretTitle,
            secretBody: scam.secretBody,
            secretLink: scam.secretLink,
            habit: scam.habit,
            helpLink: scam.helpLink,
            exampleMark: scam.exampleMark,
          }}
          helpHref={helpHref}
          secretHref={secretHref}
        />
        <noscript>
          <p className="checker-noscript">{scam.sign.noscript}</p>
        </noscript>
        <h3>{scam.sign.staticTitle}</h3>
        <ul className="sign-static">
          {scam.sign.static.map((line) => (
            <li key={line}>
              <RichText locale={locale} text={line} />
            </li>
          ))}
        </ul>
      </section>
      <section className="airy-panel">
        <h2>{scam.checklistTitle}</h2>
        <ul className="scam-checklist">
          {CHECKLIST_ORDER.map((code) => (
            <li key={code}>
              <RichText locale={locale} text={scam.reasons[code]} />
            </li>
          ))}
        </ul>
        <p>
          <RichText locale={locale} text={scam.habit} />
        </p>
        <p>
          <Link href={helpHref}>{scam.helpLink}</Link>
        </p>
      </section>
    </article>
  );
}
