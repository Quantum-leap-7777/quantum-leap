import { CopyContractButton } from "@/components/CopyContractButton";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/locales";
import { TOBY_CONTRACT, TOBYWORLD_LINKS } from "@/lib/tobyworld";

const LINK_LABEL = {
  tobyworld: "linkTobyworld",
  pond: "linkPond",
  faucet: "linkFaucet",
  deeds: "linkDeeds",
  tobyisms: "linkTobyisms",
  toadvault: "linkToadvault",
  merch: "linkMerch",
  x: "linkX",
  telegram: "linkTelegram",
} as const;

export function TobyworldPage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).tobyworld;
  return (
    <article className="page tobyworld-page">
      <div className="airy-panel">
        <h1>{copy.title}</h1>
        <p className="lead">
          <RichText locale={locale} text={copy.lead} />
        </p>
      </div>
      <div className="callout" role="note">
        <p>
          <RichText locale={locale} text={copy.readOnly} />
        </p>
      </div>
      <section className="content-section" aria-labelledby="toby-overview">
        <h2 id="toby-overview">{copy.tokenTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.tokenLead} />
        </p>
        <h3>{copy.contractLabel}</h3>
        <p className="contract-spoken" data-read-as={copy.contractSpoken}>
          <code className="contract-address" dir="ltr">
            {TOBY_CONTRACT}
          </code>
        </p>
        <p className="contract-copy no-print" data-read="skip">
          <CopyContractButton
            value={TOBY_CONTRACT}
            idle={copy.copy}
            copied={copy.copied}
            failed={copy.copyFailed}
          />
        </p>
        <p>
          <RichText locale={locale} text={copy.contractNote} />
        </p>
      </section>
      <section className="content-section" aria-labelledby="toby-tokenomics">
        <h2 id="toby-tokenomics">{copy.tokenomicsTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.tokenomicsLead} />
        </p>
        <ul>
          {copy.allocation.map((item) => (
            <li key={item}>
              <RichText locale={locale} text={item} />
            </li>
          ))}
        </ul>
      </section>
      <section className="content-section" aria-labelledby="toby-ecosystem">
        <h2 id="toby-ecosystem">{copy.ecosystemTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.ecosystemLead} />
        </p>
        <p>
          <RichText locale={locale} text={copy.deeds} />
        </p>
      </section>
      <section className="content-section" id="official-links" aria-labelledby="toby-links">
        <h2 id="toby-links">{copy.linksTitle}</h2>
        <p>
          <RichText locale={locale} text={copy.linksLead} />
        </p>
        <ul className="official-links">
          {TOBYWORLD_LINKS.map((link) => (
            <li key={link.id}>
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {copy[LINK_LABEL[link.id]]}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
