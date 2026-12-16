"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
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

export function LanguagePicker() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const { locale, messages } = useMessages();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(LOCALES.indexOf(locale));
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const search = searchParams.toString();

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale);
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (listRef.current?.contains(target) || buttonRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  function hrefFor(code: Locale): string {
    const path = pathForLocale(pathname, code);
    return search ? `${path}?${search}` : path;
  }

  function onButtonKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
      setActive(LOCALES.indexOf(locale));
    }
  }

  function onListKeyDown(event: React.KeyboardEvent) {
    const next = movePickerIndex(active, event.key, LOCALES.length);
    if (next !== null) {
      event.preventDefault();
      setActive(next);
      const option = listRef.current?.querySelectorAll<HTMLAnchorElement>("a")[next];
      option?.focus();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
  }

  return (
    <div className="lang-picker" ref={listRef}>
      <button
        ref={buttonRef}
        type="button"
        className="lang-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpen((was) => !was);
          setActive(LOCALES.indexOf(locale));
        }}
        onKeyDown={onButtonKeyDown}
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
      </button>
      {open ? (
        <div className="lang-menu">
          <div
            id={listId}
            role="listbox"
            aria-label={messages.picker.list}
            tabIndex={-1}
            onKeyDown={onListKeyDown}
          >
            {LOCALES.map((code, index) => (
              <Link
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
                  setOpen(false);
                }}
              >
                {LOCALE_META[code].nativeName}
              </Link>
            ))}
          </div>
          <p className="lang-planned">{messages.picker.traditional}</p>
        </div>
      ) : null}
    </div>
  );
}
