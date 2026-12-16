"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { useMessages } from "@/i18n/MessagesProvider";
import { isHomePath, pathForLocale } from "@/i18n/locales";

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const { locale, messages } = useMessages();
  const primary = [
    { href: pathForLocale("/", locale), label: messages.nav.check, home: true },
    { href: pathForLocale("/paths/", locale), label: messages.nav.paths, home: false },
    { href: pathForLocale("/safety/", locale), label: messages.nav.safety, home: false },
  ];
  const more = [
    { href: pathForLocale("/faq/", locale), label: messages.nav.faq, home: false },
    { href: pathForLocale("/qa/", locale), label: messages.nav.qa, home: false },
    { href: pathForLocale("/about/", locale), label: messages.nav.about, home: false },
  ];

  function isCurrent(item: { href: string; home: boolean }) {
    return item.home
      ? isHomePath(pathname)
      : pathname === item.href || pathname.startsWith(item.href);
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={pathForLocale("/", locale)} className="brand">
          <img className="brand-mark" src="/brand/toad.svg" alt="" width={42} height={42} />
          <span>{messages.brand.name}</span>
          <span className="brand-tag">{messages.brand.phase}</span>
        </Link>
        <nav className="site-nav" aria-label={messages.nav.label}>
          {primary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <MoreMenu
            label={messages.nav.more}
            items={more}
            current={more.some((item) => isCurrent(item))}
            isCurrent={isCurrent}
          />
        </nav>
        <Suspense fallback={null}>
          <LanguagePicker />
        </Suspense>
      </div>
    </header>
  );
}

function MoreMenu({
  label,
  items,
  current,
  isCurrent,
}: {
  label: string;
  items: { href: string; label: string; home: boolean }[];
  current: boolean;
  isCurrent: (item: { href: string; home: boolean }) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="nav-more" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`nav-more-button${current ? " is-current" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        onClick={() => setOpen((was) => !was)}
      >
        {label}
      </button>
      {open ? (
        <div id={menuId} className="nav-more-panel" role="group" aria-label={label}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
