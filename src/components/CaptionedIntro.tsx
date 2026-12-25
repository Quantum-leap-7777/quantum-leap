import { RichText } from "@/i18n/RichText";
import { LOCALES, LOCALE_META, type Locale } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";

/** Server-rendered welcome video. The file stays unloaded until someone presses play. */
export function CaptionedIntro({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).video;
  return (
    <section
      className="caption-video"
      id="watch"
      data-read="skip"
      aria-labelledby="watch-heading"
    >
      <h2 id="watch-heading">{copy.title}</h2>
      <p>{copy.lead}</p>
      <video
        controls
        playsInline
        preload="none"
        poster="/__cursor/assets/video/intro-poster.png"
        aria-label={copy.label}
      >
        <source src="/__cursor/assets/video/intro-en.mp4" type="video/mp4" />
        {LOCALES.map((code) => (
          <track
            key={code}
            kind="captions"
            src={`/__cursor/assets/video/intro-${code}.vtt`}
            srcLang={LOCALE_META[code].htmlLang}
            label={LOCALE_META[code].nativeName}
            default={code === locale}
          />
        ))}
      </video>
      <details className="explainer caption-transcript">
        <summary>{copy.transcript}</summary>
        <div className="explainer-body">
          {copy.cards.map((card) => (
            <p key={card}>
              <RichText text={card} locale={locale} />
            </p>
          ))}
        </div>
      </details>
    </section>
  );
}
