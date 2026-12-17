"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMessages } from "@/i18n/MessagesProvider";
import {
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  LOCALES,
  dirFor,
  htmlLang,
  localeShortCode,
  movePickerIndex,
  pathForLocale,
  type Locale,
} from "@/i18n/locales";

/**
 * The links are real anchors in the static HTML, inside a details menu.
 * Opening the menu and changing language both work with JavaScript off.
 * With JavaScript, the same links also remember the choice on this device.
 */
export function LanguagePicker() {
  const pathname = usePathname() ?? "/";
  const { locale, messages } = useMessages();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(LOCALES.indexOf(locale));
  const [search, setSearch] = useState("");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale);
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  useEffect(() => {
    setSearch(window.location.search.replace(/^\?/, ""));
  }, [pathname]);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    const onPointer = (event: MouseEvent) => {
      if (!details.open || details.contains(event.target as Node)) return;
      details.open = false;
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function hrefFor(code: Locale): string {
    const path = pathForLocale(pathname, code);
    return search ? `${path}?${search}` : path;
  }

  function onSummaryKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    const details = detailsRef.current;
    if (details) details.open = true;
    const index = LOCALES.indexOf(locale);
    setActive(index);
    listRef.current?.querySelectorAll<HTMLAnchorElement>("a")[index]?.focus();
  }

  function onListKeyDown(event: React.KeyboardEvent) {
    const next = movePickerIndex(active, event.key, LOCALES.length);
    if (next !== null) {
      event.preventDefault();
      setActive(next);
      listRef.current?.querySelectorAll<HTMLAnchorElement>("a")[next]?.focus();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      if (detailsRef.current) detailsRef.current.open = false;
      summaryRef.current?.focus();
    }
  }

  return (
    <details
      className="lang-picker"
      ref={detailsRef}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary
        ref={summaryRef}
        className="lang-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onKeyDown={onSummaryKeyDown}
      >
        <span aria-hidden="true">Aa</span>
        <span className="lang-native" aria-hidden="true" lang={htmlLang(locale)}>
          {LOCALE_META[locale].nativeName}
        </span>
        <span className="lang-short" aria-hidden="true">
          {localeShortCode(locale)}
        </span>
        <span className="visually-hidden">
          {messages.picker.button} {LOCALE_META[locale].nativeName}
        </span>
      </summary>
      <div className="lang-menu">
        <div
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label={messages.picker.list}
          tabIndex={-1}
          onKeyDown={onListKeyDown}
        >
          {LOCALES.map((code, index) => (
            <a
              key={code}
              href={hrefFor(code)}
              role="option"
              lang={htmlLang(code)}
              hrefLang={htmlLang(code)}
              aria-selected={code === locale}
              className={index === active ? "is-active" : undefined}
              onClick={() => {
                try {
                  localStorage.setItem(LOCALE_STORAGE_KEY, code);
                } catch {
                  /* private mode */
                }
                if (detailsRef.current) detailsRef.current.open = false;
              }}
            >
              {LOCALE_META[code].nativeName}
            </a>
          ))}
        </div>
        <p className="lang-planned">{messages.picker.traditional}</p>
      </div>
    </details>
  );
}
