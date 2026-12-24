import { ArticleView } from "@/i18n/ArticleView";
import { KeepLabels } from "@/i18n/keepLabels";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/locales";
import { pathForLocale } from "@/i18n/locales";
import { checkerCopy, notifyCopy, pathCardCopy, walkClientPayload } from "@/i18n/slices";
import { CaptionedIntro } from "@/components/CaptionedIntro";
import { AddressChecker } from "@/components/AddressChecker";
import { AskCommunityButton } from "@/components/AskCommunityButton";
import { PUBLIC_HELPERS } from "@/data/helpers";
import { forumCategoryUrl, forumProfileUrl } from "@/lib/forum";
import { MiniGuide } from "@/components/MiniGuide";
import { NotifySignup } from "@/components/NotifySignup";
import { PathCards } from "@/components/PathCards";
import { Walkthrough } from "@/components/Walkthrough";
import Link from "next/link";

export function HomePage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  return (
    <>
      <section className="hero">
        <p className="eyebrow">{m.home.eyebrow}</p>
        <h1>
          <KeepLabels locale={locale} text={m.home.title} />
        </h1>
        <p className="lead">
          <RichText locale={locale} text={m.home.lead} />
        </p>
        <p className="center">
          <Link href={pathForLocale("/help/", locale)}>{m.home.helpLink}</Link>
        </p>
        <p className="center">
          <Link href={`${pathForLocale("/paths/walk-me-through/", locale)}#watch`}>
            {m.home.videoLink}
          </Link>
        </p>
        <p className="center">
          <Link href={pathForLocale("/check-link/", locale)}>
            {locale === "zh" && m.home.scamLink.includes("？") ? (
              <>
                {m.home.scamLink.slice(0, m.home.scamLink.indexOf("？") + 1)}
                <span className="keep-label">{m.home.scamLink.slice(m.home.scamLink.indexOf("？") + 1)}</span>
              </>
            ) : (
              m.home.scamLink
            )}
          </Link>
        </p>
      </section>
      <p className="center">
        <Link href={pathForLocale("/verify/", locale)}>{m.home.verifyLink}</Link>
      </p>
      <section className="section strip airy-panel" aria-labelledby="strip-heading">
        <h2 id="strip-heading" className="center">
          {m.home.stripTitle}
        </h2>
        <div className="card-grid">
          {m.home.strip.map((item) => (
            <div className="mini-card strip-card" key={item}>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section" aria-label={m.mini.toggle}>
        <MiniGuide copy={m.mini} />
      </section>
      <section className="section" aria-labelledby="check-heading">
        <AddressChecker {...checkerCopy(m)} />
      </section>
      <section className="section airy-panel" aria-labelledby="how-heading">
        <h2 id="how-heading" className="center">
          {m.home.looksTitle}
        </h2>
        <p className="section-intro center">
          <RichText locale={locale} text={m.home.looksBody} />
        </p>
        <p className="center">
          <Link href={pathForLocale("/faq/#elsewhere", locale)}>{m.home.elsewhere}</Link>
        </p>
      </section>
      <section className="section airy-panel" aria-labelledby="paths-heading">
        <h2 id="paths-heading" className="center">
          {m.home.pathsTitle}
        </h2>
        <p className="section-intro center">{m.home.pathsLead}</p>
        <PathCards {...pathCardCopy(m)} />
      </section>
      <section className="section">
        <div className="callout neutral">
          <h3>{m.home.scamTitle}</h3>
          <p>
            <RichText locale={locale} text={m.home.scamBody} />
          </p>
        </div>
      </section>
      <aside className="home-closing">
        <p>{m.home.closing}</p>
        <p className="home-closing-tag-row">
          <a
            className="home-closing-tag"
            href="https://jesse.xyz/writing/builders/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {m.home.builders}
          </a>
        </p>
      </aside>
    </>
  );
}

export function PathsPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const m = messages.paths.index;
  return (
    <article className="page">
      <div className="airy-panel">
        <h1>{m.title}</h1>
        <p className="lead">{m.lead}</p>
      </div>
      <PathCards {...pathCardCopy(messages)} />
    </article>
  );
}

export function FaqPage({ locale }: { locale: Locale }) {
  return <ArticleView article={getMessages(locale).faq} locale={locale} />;
}

export function SafetyPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const safety = messages.safety;
  return (
    <>
      <ArticleView article={safety} locale={locale} />
      <section className="section airy-panel" aria-labelledby="safety-companion">
        <h2 id="safety-companion">{safety.companionTitle}</h2>
        <p>
          <RichText locale={locale} text={safety.fieldBody} />
        </p>
        <p className="center">
          <Link href={pathForLocale("/field-guide/", locale)}>{safety.fieldLink}</Link>
        </p>
        <p>
          <RichText locale={locale} text={safety.guardrailsBody} />
        </p>
        <p className="center">
          <Link href={pathForLocale("/guardrails/", locale)}>{safety.guardrailsLink}</Link>
        </p>
      </section>
    </>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  return <ArticleView article={getMessages(locale).about} locale={locale} />;
}

export function LicensePage({
  locale,
  text,
}: {
  locale: Locale;
  text: string;
}) {
  const copy = getMessages(locale).license;
  return (
    <article className="page">
      <div className="airy-panel">
        <h1>{copy.title}</h1>
        <p className="lead">{copy.lead}</p>
      </div>
      <pre className="license-text">{text}</pre>
    </article>
  );
}

export function KeepPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <ArticleView
      article={messages.keep}
      locale={locale}
      signup={<NotifySignup {...notifyCopy(messages)} />}
    />
  );
}

export function WalkPage({ locale }: { locale: Locale }) {
  return (
    <>
      <CaptionedIntro locale={locale} />
      <Walkthrough {...walkClientPayload(getMessages(locale))} />
    </>
  );
}

export function QuestionsPage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).qa;
  return (
    <article className="page qa-page">
      <div className="airy-panel">
        <p className="status-badge soon">{copy.soon}</p>
        <h1>{copy.title}</h1>
        <p className="lead">{copy.welcome}</p>
        <div className="qa-ask">
          <AskCommunityButton label={copy.ask} href={forumCategoryUrl(locale)} />
          <p>
            <RichText locale={locale} text={copy.until} />
          </p>
        </div>
      </div>
      <section className="content-section" aria-labelledby="qa-promises">
        <h2 id="qa-promises">{copy.promisesTitle}</h2>
        <p>{copy.promisesLead}</p>
        <ol className="qa-promises">
          {copy.promises.map((promise) => (
            <li key={promise}>
              <p>
                <RichText locale={locale} text={promise} />
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section className="content-section qa-helpers" aria-labelledby="qa-helpers">
        <h2 id="qa-helpers">{copy.helpersTitle}</h2>
        <p className="qa-helper-badge">
          <span aria-hidden="true">{copy.helperBadge}</span>
        </p>
        <p>{copy.helpersBody}</p>
        <ul className="qa-helper-list">
          {PUBLIC_HELPERS.map((helper) => (
            <li key={helper.username}>
              <a
                href={forumProfileUrl(helper.username)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span dir="ltr">@{helper.username}</span>
              </a>
              <span>{helper.name}</span>
              <span className="qa-helper-official">{copy.officialHelperBadge}</span>
            </li>
          ))}
        </ul>
        <p>{copy.helpersNote}</p>
      </section>
    </article>
  );
}

export function DiyPage({ locale }: { locale: Locale }) {
  return <ArticleView article={getMessages(locale).soon.doItMyself} locale={locale} />;
}

export function BringPage({ locale }: { locale: Locale }) {
  return <ArticleView article={getMessages(locale).soon.bring} locale={locale} />;
}

export function OrgPage({ locale }: { locale: Locale }) {
  return <ArticleView article={getMessages(locale).soon.org} locale={locale} />;
}
