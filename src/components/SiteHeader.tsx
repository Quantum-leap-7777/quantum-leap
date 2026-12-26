"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { useMessages } from "@/i18n/MessagesProvider";
import { pathForLocale } from "@/i18n/locales";
import {
  navIsCurrent,
  phoneMenuTransition,
  phoneNavLinks,
  type PhoneMenuEvent,
  type PhoneNavId,
} from "@/lib/phoneMenu";

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const { locale, messages } = useMessages();
  const primary = [
    { href: pathForLocale("/", locale), label: messages.nav.check, home: true },
    { href: pathForLocale("/paths/", locale), label: messages.nav.paths, home: false },
    { href: pathForLocale("/safety/", locale), label: messages.nav.safety, home: false },
  ];
  const more = [
    { href: pathForLocale("/help/", locale), label: messages.nav.help, home: false },
    { href: pathForLocale("/check-link/", locale), label: messages.nav.link, home: false },
    { href: pathForLocale("/verify/", locale), label: messages.nav.verify, home: false },
    { href: pathForLocale("/guardrails/", locale), label: messages.nav.guardrails, home: false },
    { href: pathForLocale("/field-guide/", locale), label: messages.nav.field, home: false },
    { href: pathForLocale("/faq/", locale), label: messages.nav.faq, home: false },
    { href: pathForLocale("/qa/", locale), label: messages.nav.qa, home: false },
    { href: pathForLocale("/share/", locale), label: messages.nav.share, home: false },
    { href: pathForLocale("/about/", locale), label: messages.nav.about, home: false },
    { href: pathForLocale("/working-group/", locale), label: messages.nav.working, home: false },
    { href: pathForLocale("/tobyworld/", locale), label: messages.nav.tobyworld, home: false },
  ];

  function isCurrent(item: { href: string; home: boolean }) {
    return navIsCurrent(pathname, item.href, item.home);
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={pathForLocale("/", locale)} className="brand">
          <img className="brand-mark" src="/brand/toad.svg" alt="" width={42} height={42} />
          <span className="brand-name">{messages.brand.name}</span>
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
            replayLabel={messages.intro.replay}
            items={more}
            current={more.some((item) => isCurrent(item))}
            isCurrent={isCurrent}
          />
        </nav>
        <div className="header-tools">
          <PhoneMenu
            label={messages.nav.menu}
            navLabel={messages.nav.label}
            replayLabel={messages.intro.replay}
            items={phoneNavLinks(locale).map((item) => ({
              ...item,
              label: messages.nav[item.id],
            }))}
            pathname={pathname}
          />
          <LanguagePicker />
        </div>
      </div>
    </header>
  );
}

function PhoneMenu({
  label,
  navLabel,
  replayLabel,
  items,
  pathname,
}: {
  label: string;
  navLabel: string;
  replayLabel: string;
  items: { id: PhoneNavId; href: string; home: boolean; label: string }[];
  pathname: string;
}) {
  const menuId = useId();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  function apply(event: PhoneMenuEvent, focus: "now" | "defer" | "skip" = "now") {
    const next = phoneMenuTransition(detailsRef.current?.open ?? open, event);
    const details = detailsRef.current;
    if (details && details.open !== next.open) details.open = next.open;
    if (next.focus === "panel") details?.querySelector("a")?.focus();
    if (next.focus !== "button" || focus === "skip") return;
    const button = summaryRef.current;
    // A tap's own focus move happens after mousedown. Wait, then restore the button
    // unless the tap landed on another control.
    if (focus === "defer") window.setTimeout(() => button?.focus(), 0);
    else button?.focus();
  }
  const applyRef = useRef(apply);
  applyRef.current = apply;

  useEffect(() => {
    if (detailsRef.current?.open) detailsRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        applyRef.current("escape");
      }
    };
    const onPointer = (event: MouseEvent) => {
      const details = detailsRef.current;
      if (!details || details.contains(event.target as Node)) return;
      const node = event.target instanceof Element ? event.target : null;
      const keepsFocus = Boolean(node?.closest("a, button, input, textarea, select, [tabindex]"));
      applyRef.current("outside", keepsFocus ? "skip" : "defer");
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <details
      ref={detailsRef}
      className="phone-menu"
      onToggle={(event) => {
        const nextOpen = event.currentTarget.open;
        setOpen(nextOpen);
        if (nextOpen) event.currentTarget.querySelector("a")?.focus();
      }}
    >
      <summary
        ref={summaryRef}
        className="phone-menu-button"
        aria-expanded={open}
        aria-controls={menuId}
      >
        <MenuIcon />
        <span className="phone-menu-label">{label}</span>
      </summary>
      <div id={menuId} className="phone-menu-panel">
        <nav aria-label={navLabel}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={navIsCurrent(pathname, item.href, item.home) ? "page" : undefined}
              onClick={() => apply("link")}
            >
              {item.label}
            </Link>
          ))}
          <a href="#welcome" data-intro-replay="" onClick={() => apply("link")}>
            {replayLabel}
          </a>
        </nav>
      </div>
    </details>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function MoreMenu({
  label,
  replayLabel,
  items,
  current,
  isCurrent,
}: {
  label: string;
  replayLabel: string;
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
          <a href="#welcome" data-intro-replay="" onClick={() => setOpen(false)}>
            {replayLabel}
          </a>
        </div>
      ) : null}
    </div>
  );
}
