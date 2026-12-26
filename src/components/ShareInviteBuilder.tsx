"use client";

import { useEffect, useMemo, useState } from "react";
import { pathForLocale, type Locale } from "@/i18n/locales";
import { attemptCopy, copyButtonLabel, type CopyState } from "@/lib/copyText";
import { FROM_NAME_MAX, buildFromInviteUrl, sanitizeFromName } from "@/lib/fromInvite";

export type ShareInviteCopy = {
  nameLabel: string;
  nameExample: string;
  clear: string;
  pageLabel: string;
  pageHome: string;
  pageField: string;
  pageCommunity: string;
  copy: string;
  copied: string;
  copyFailed: string;
  linkLabel: string;
};

const PAGES = [
  { id: "home", path: "/" },
  { id: "field", path: "/field-guide/" },
  { id: "community", path: "/qa/" },
] as const;

export function ShareInviteBuilder({
  locale,
  copy,
}: {
  locale: Locale;
  copy: ShareInviteCopy;
}) {
  const [name, setName] = useState("");
  const [page, setPage] = useState<(typeof PAGES)[number]["id"]>("home");
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = useMemo(() => {
    const path = pathForLocale(PAGES.find((item) => item.id === page)?.path ?? "/", locale);
    return buildFromInviteUrl(origin || "https://quantum-leap-7777.apps.grok.bot", path, name);
  }, [locale, name, origin, page]);

  const clean = sanitizeFromName(name);

  return (
    <div className="share-builder">
      <label className="share-label" htmlFor="share-name">
        {copy.nameLabel}
      </label>
      <p className="share-example" id="share-name-example">
        {copy.nameExample}
      </p>
      <div className="share-name-row">
        <input
          id="share-name"
          className="share-name-input"
          type="text"
          value={name}
          maxLength={FROM_NAME_MAX}
          autoComplete="nickname"
          placeholder={copy.nameExample}
          aria-describedby="share-name-example"
          onChange={(event) => {
            setName(event.target.value);
            setCopyState("idle");
          }}
        />
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            setName("");
            setCopyState("idle");
          }}
        >
          {copy.clear}
        </button>
      </div>
      <label className="share-label" htmlFor="share-page">
        {copy.pageLabel}
      </label>
      <select
        id="share-page"
        className="share-page-select"
        value={page}
        onChange={(event) => {
          setPage(event.target.value as (typeof PAGES)[number]["id"]);
          setCopyState("idle");
        }}
      >
        <option value="home">{copy.pageHome}</option>
        <option value="field">{copy.pageField}</option>
        <option value="community">{copy.pageCommunity}</option>
      </select>
      <p className="share-link-label">{copy.linkLabel}</p>
      <p className="share-link" dir="ltr" data-read="skip">
        {link}
      </p>
      {name && !clean ? <p className="share-invalid">{copy.nameExample}</p> : null}
      <p>
        <button
          type="button"
          className="button"
          onClick={async () => {
            setCopyState(await attemptCopy(link));
          }}
        >
          {copyButtonLabel(copyState, {
            idle: copy.copy,
            copied: copy.copied,
            failed: copy.copyFailed,
          })}
        </button>
      </p>
    </div>
  );
}
