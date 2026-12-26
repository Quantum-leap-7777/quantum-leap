import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/locales";
import { ShareInviteBuilder } from "@/components/ShareInviteBuilder";
import { forumCategoryUrl } from "@/lib/forum";

export function SharePage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).share;
  return (
    <article className="page share-page">
      <div className="airy-panel">
        <h1>{copy.title}</h1>
        <p className="lead">
          <RichText locale={locale} text={copy.lead} />
        </p>
      </div>
      <section className="content-section" aria-labelledby="share-build">
        <h2 id="share-build">{copy.buildTitle}</h2>
        <div className="share-nested">
          <ShareInviteBuilder
            locale={locale}
            copy={{
              nameLabel: copy.nameLabel,
              nameExample: copy.nameExample,
              clear: copy.clear,
              pageLabel: copy.pageLabel,
              pageHome: copy.pageHome,
              pageField: copy.pageField,
              pageCommunity: copy.pageCommunity,
              copy: copy.copy,
              copied: copy.copied,
              copyFailed: copy.copyFailed,
              linkLabel: copy.linkLabel,
            }}
          />
        </div>
      </section>
      <section className="content-section" aria-labelledby="share-privacy">
        <h2 id="share-privacy">{copy.privacyTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.privacy} />
        </p>
      </section>
      <section className="content-section" aria-labelledby="share-helpers">
        <h2 id="share-helpers">{copy.helpersTitle}</h2>
        <div className="share-nested">
          <p>
            <RichText locale={locale} text={copy.helpers} />
          </p>
          <p>
            <a href={forumCategoryUrl(locale)} target="_blank" rel="noopener noreferrer">
              {copy.helpersLink}
            </a>
          </p>
        </div>
      </section>
    </article>
  );
}
