import Link from "next/link";
import { ScamChecker } from "@/components/ScamChecker";
import { getMessages } from "@/i18n/messages";
import { pathForLocale, type Locale } from "@/i18n/locales";
import { CHECKLIST_ORDER } from "@/lib/scamCheck";

/** The checklist is ordinary HTML, so it is still there with JavaScript off. */
export function ScamPage({ locale }: { locale: Locale }) {
  const scam = getMessages(locale).scam;
  return (
    <article className="page scam-page">
      <h1>{scam.title}</h1>
      <p className="lead">{scam.lead}</p>
      <ScamChecker
        copy={scam}
        helpHref={pathForLocale("/help/", locale)}
        secretHref={pathForLocale("/help/#recovery-words", locale)}
      />
      <noscript>
        <p className="checker-noscript">{scam.noscript}</p>
      </noscript>
      <h2>{scam.checklistTitle}</h2>
      <ul className="scam-checklist">
        {CHECKLIST_ORDER.map((code) => (
          <li key={code}>{scam.reasons[code]}</li>
        ))}
      </ul>
      <p>{scam.habit}</p>
      <p>
        <Link href={pathForLocale("/help/", locale)}>{scam.helpLink}</Link>
      </p>
    </article>
  );
}
