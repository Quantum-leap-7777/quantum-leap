"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { getMessages } from "@/i18n/messages";
import { isHomePath, localeFromPath, pathForLocale } from "@/i18n/locales";

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  const messages = getMessages(locale);
  const items = [
    { href: pathForLocale("/", locale), label: messages.nav.check, home: true },
    { href: pathForLocale("/paths/", locale), label: messages.nav.paths, home: false },
    { href: pathForLocale("/safety/", locale), label: messages.nav.safety, home: false },
    { href: pathForLocale("/faq/", locale), label: messages.nav.faq, home: false },
    { href: pathForLocale("/qa/", locale), label: messages.nav.qa, home: false },
    { href: pathForLocale("/about/", locale), label: messages.nav.about, home: false },
  ];

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={pathForLocale("/", locale)} className="brand">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2 4 5.5v5.2c0 5 3.4 9.3 8 10.8 4.6-1.5 8-5.8 8-10.8V5.5L12 2Z" />
            <path d="M9 12l2 2 4-4.5" />
          </svg>
          <span>{messages.brand.name}</span>
          <span className="brand-tag">{messages.brand.phase}</span>
        </Link>
        <nav className="site-nav" aria-label={messages.nav.label}>
          {items.map((item) => {
            const current = item.home
              ? isHomePath(pathname)
              : pathname === item.href || pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Suspense fallback={null}>
          <LanguagePicker />
        </Suspense>
      </div>
    </header>
  );
}
