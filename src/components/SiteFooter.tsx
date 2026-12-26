"use client";

import Link from "next/link";
import { KeepLabels } from "@/i18n/keepLabels";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import { pathForLocale } from "@/i18n/locales";

const REPO_URL = "https://github.com/Quantum-leap-7777/quantum-leap";

export function SiteFooter() {
  const { locale, messages } = useMessages();
  const links = [
    { href: pathForLocale("/", locale), label: messages.nav.check },
    { href: pathForLocale("/help/", locale), label: messages.nav.help },
    { href: pathForLocale("/check-link/", locale), label: messages.nav.link },
    { href: pathForLocale("/verify/", locale), label: messages.nav.verify },
    { href: pathForLocale("/guardrails/", locale), label: messages.nav.guardrails },
    { href: pathForLocale("/paths/", locale), label: messages.nav.paths },
    { href: pathForLocale("/safety/", locale), label: messages.nav.safety },
    { href: pathForLocale("/field-guide/", locale), label: messages.nav.field },
    { href: pathForLocale("/faq/", locale), label: messages.nav.faq },
    { href: pathForLocale("/qa/", locale), label: messages.nav.qa },
    { href: pathForLocale("/share/", locale), label: messages.nav.share },
    { href: pathForLocale("/about/", locale), label: messages.nav.about },
    { href: pathForLocale("/working-group/", locale), label: messages.nav.working },
    { href: pathForLocale("/tobyworld/", locale), label: messages.nav.tobyworld },
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <h3>{messages.brand.name}</h3>
          <p>{messages.footer.blurb}</p>
        </div>
        <div>
          <h3>{messages.footer.siteTitle}</h3>
          <ul>
            {links.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <KeepLabels locale={locale} text={item.label} />
                </Link>
              </li>
            ))}
            <li>
              <a href="#welcome" data-intro-replay="">
                {messages.intro.replay}
              </a>
            </li>
            <li>
              <a href={REPO_URL} rel="noopener noreferrer">
                {messages.footer.sourceCode}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3>{messages.footer.sourcesTitle}</h3>
          <ul>
            <li>
              <a href="https://base.org" target="_blank" rel="noopener noreferrer">
                {messages.footer.sourceBase}
              </a>
            </li>
            <li>
              <a href="https://ethereum.org" target="_blank" rel="noopener noreferrer">
                {messages.footer.sourceEthereum}
              </a>
            </li>
            <li>
              <a href="https://safe.global" target="_blank" rel="noopener noreferrer">
                {messages.footer.sourceSafe}
              </a>
            </li>
            <li>
              <a
                href="https://csrc.nist.gov/pubs/fips/203/final"
                target="_blank"
                rel="noopener noreferrer"
              >
                {messages.footer.sourceNist}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-legal">
        <p>
          <RichText locale={locale} text={messages.footer.legal} />
        </p>
      </div>
    </footer>
  );
}
