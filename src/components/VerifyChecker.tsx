"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import {
  VERIFY_EXAMPLES,
  anyVerifyText,
  emptyVerifyFields,
  isVerifyExample,
  type VerifyFields,
} from "@/lib/verifyExamples";
import { looksLikeVerifySecret, verifySignature, type VerifyResult } from "@/lib/verifySignature";

export type VerifyCheckerCopy = {
  steps: readonly string[];
  messageLabel: string;
  messagePlaceholder: string;
  signatureLabel: string;
  signaturePlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  button: string;
  clearButton: string;
  exampleNote: string;
  examplesLabel: string;
  exampleMark: string;
  exampleMatch: string;
  exampleEdited: string;
  empty: string;
  badAddress: string;
  matchTitle: string;
  matchBody: string;
  mismatchTitle: string;
  mismatchBody: string;
  expectedLabel: string;
  signedLabel: string;
  recoveredTitle: string;
  recoveredBody: string;
  invalidTitle: string;
  invalidBody: string;
  caveat: string;
  secretTitle: string;
  secretBody: string;
  secretLink: string;
};

/**
 * The check runs in the browser. Nothing is sent, and nothing is stored.
 * The fields start empty, and a restored page clears them again.
 * A seed phrase or a private key is cleared and is not checked further.
 */
export function VerifyChecker({
  copy,
  secretHref,
}: {
  copy: VerifyCheckerCopy;
  secretHref: string;
}) {
  const { locale } = useMessages();
  const [fields, setFields] = useState<VerifyFields>(() => emptyVerifyFields());
  const [result, setResult] = useState<VerifyResult | null>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);
  const signatureField = useRef<HTMLTextAreaElement>(null);
  const addressField = useRef<HTMLInputElement>(null);
  const example = isVerifyExample(fields);

  useEffect(() => {
    function reset() {
      setFields(emptyVerifyFields());
      setResult(null);
      if (messageField.current) messageField.current.value = "";
      if (signatureField.current) signatureField.current.value = "";
      if (addressField.current) addressField.current.value = "";
    }
    reset();
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function clearAll() {
    setFields(emptyVerifyFields());
    setResult(null);
  }

  function update(name: keyof VerifyFields, value: string) {
    if (looksLikeVerifySecret(value)) {
      setFields((current) => ({ ...current, [name]: "" }));
      setResult({ kind: "secret" });
      return;
    }
    setFields((current) => {
      const next = { ...current, [name]: value };
      return next;
    });
    setResult(null);
  }

  async function loadExample(next: VerifyFields) {
    setFields(next);
    setResult(await verifySignature(next));
  }

  async function onCheck() {
    setResult(await verifySignature(fields));
  }

  return (
    <div className="verify-check">
      <ol className="scam-steps">
        {copy.steps.map((step) => (
          <li key={step}>
            <RichText text={step} locale={locale} />
          </li>
        ))}
      </ol>
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <label htmlFor="verify-message">{copy.messageLabel}</label>
      <textarea
        id="verify-message"
        ref={messageField}
        name="qss-verify-message"
        className="checker-input verify-message"
        value={fields.message}
        onChange={(event) => update("message", event.target.value)}
        placeholder={copy.messagePlaceholder}
        rows={4}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <label htmlFor="verify-signature">{copy.signatureLabel}</label>
      <textarea
        id="verify-signature"
        ref={signatureField}
        name="qss-verify-signature"
        className="checker-input verify-signature"
        value={fields.signature}
        onChange={(event) => update("signature", event.target.value)}
        placeholder={copy.signaturePlaceholder}
        rows={3}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <label htmlFor="verify-address">{copy.addressLabel}</label>
      <input
        id="verify-address"
        ref={addressField}
        name="qss-verify-address"
        className="checker-input verify-address"
        value={fields.address}
        onChange={(event) => update("address", event.target.value)}
        placeholder={copy.addressPlaceholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <div className="scam-actions">
        <button type="button" className="button" onClick={() => void onCheck()}>
          {copy.button}
        </button>
        {anyVerifyText(fields) ? (
          <button type="button" className="button button-quiet" onClick={clearAll}>
            {copy.clearButton}
          </button>
        ) : null}
      </div>
      <div className="sign-examples" aria-label={copy.examplesLabel}>
        <button
          type="button"
          className="sample-chip"
          onClick={() => void loadExample(VERIFY_EXAMPLES.match)}
        >
          {copy.exampleMark}: {copy.exampleMatch}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => void loadExample(VERIFY_EXAMPLES.edited)}
        >
          {copy.exampleMark}: {copy.exampleEdited}
        </button>
      </div>
      {result ? (
        <VerifyResultView result={result} copy={copy} secretHref={secretHref} example={example} />
      ) : null}
    </div>
  );
}

function VerifyResultView({
  result,
  copy,
  secretHref,
  example,
}: {
  result: VerifyResult;
  copy: VerifyCheckerCopy;
  secretHref: string;
  example: boolean;
}) {
  const { locale } = useMessages();

  if (result.kind === "secret") {
    return (
      <div className="callout danger" role="status">
        <h2>{copy.secretTitle}</h2>
        <p>
          <RichText text={copy.secretBody} locale={locale} />
        </p>
        <p>
          <Link href={secretHref}>{copy.secretLink}</Link>
        </p>
      </div>
    );
  }

  if (result.kind === "empty" || result.kind === "badAddress" || result.kind === "invalid") {
    const title =
      result.kind === "invalid" ? copy.invalidTitle : result.kind === "badAddress" ? copy.badAddress : copy.empty;
    const body = result.kind === "invalid" ? copy.invalidBody : null;
    if (result.kind !== "invalid") {
      return (
        <p role="status" className="scam-empty">
          {title}
        </p>
      );
    }
    return (
      <div className="callout warn" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.invalidTitle}</h2>
        <p>{body}</p>
        <p>{copy.caveat}</p>
      </div>
    );
  }

  if (result.kind === "match") {
    return (
      <div className="callout neutral" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.matchTitle}</h2>
        <p>{copy.matchBody}</p>
        <p>
          <bdi dir="ltr">{result.address}</bdi>
        </p>
        <p>{copy.caveat}</p>
      </div>
    );
  }

  if (result.kind === "mismatch") {
    return (
      <div className="callout danger" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.mismatchTitle}</h2>
        <p>{copy.mismatchBody}</p>
        <dl className="sign-facts">
          <div>
            <dt>{copy.expectedLabel}</dt>
            <dd>
              <bdi dir="ltr">{result.expected}</bdi>
            </dd>
          </div>
          <div>
            <dt>{copy.signedLabel}</dt>
            <dd>
              <bdi dir="ltr">{result.signed}</bdi>
            </dd>
          </div>
        </dl>
        <p>{copy.caveat}</p>
      </div>
    );
  }

  return (
    <div className="callout neutral" role="status">
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <h2>{copy.recoveredTitle}</h2>
      <p>
        <bdi dir="ltr">{result.address}</bdi>
      </p>
      <p>{copy.recoveredBody}</p>
      <p>{copy.caveat}</p>
    </div>
  );
}
