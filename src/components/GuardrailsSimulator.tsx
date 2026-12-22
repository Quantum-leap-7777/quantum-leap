"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RichText } from "@/i18n/RichText";
import type { Locale } from "@/i18n/locales";
import { looksLikeSecret } from "@/lib/secrets";
import {
  EXAMPLE_SHOP,
  EXAMPLE_UNKNOWN,
  anyGuardrailText,
  emptyGuardrailFields,
  exampleGuardrailFields,
  judgeGuardrails,
  type GuardrailFields,
  type GuardrailOutcome,
} from "@/lib/guardrails";

export type GuardrailsSimulatorCopy = {
  limitsTitle: string;
  offLabel: string;
  dailyLabel: string;
  dailyPlaceholder: string;
  spentLabel: string;
  spentPlaceholder: string;
  allowedLabel: string;
  allowedPlaceholder: string;
  delayLabel: string;
  delayPlaceholder: string;
  approveLabel: string;
  approvePlaceholder: string;
  requestTitle: string;
  amountLabel: string;
  amountPlaceholder: string;
  recipientLabel: string;
  recipientPlaceholder: string;
  button: string;
  clearButton: string;
  exampleNote: string;
  examplesLabel: string;
  exampleMark: string;
  exampleLimits: string;
  exampleSmall: string;
  exampleHeld: string;
  exampleUnknown: string;
  exampleDaily: string;
  exampleOff: string;
  exampleOpen: string;
  empty: string;
  invalidAmount: string;
  invalidCap: string;
  invalidSpent: string;
  invalidDelay: string;
  invalidApprove: string;
  invalidRecipient: string;
  invalidAllowed: string;
  allowedTitle: string;
  allowedBody: string;
  heldTitle: string;
  heldBody: string;
  delayedTitle: string;
  delayedBody: string;
  stoppedOffTitle: string;
  stoppedOffBody: string;
  stoppedRecipientTitle: string;
  stoppedRecipientBody: string;
  stoppedDailyTitle: string;
  stoppedDailyBody: string;
  secretTitle: string;
  secretBody: string;
  secretLink: string;
  unitNote: string;
};

type TextField = Exclude<keyof GuardrailFields, "off">;

/**
 * The practice runs in the browser. Nothing is sent, and nothing is stored.
 * Fields start empty. A seed phrase or a private key is cleared and is not judged.
 */
export function GuardrailsSimulator({
  copy,
  locale,
  secretHref,
}: {
  copy: GuardrailsSimulatorCopy;
  locale: Locale;
  secretHref: string;
}) {
  const [fields, setFields] = useState<GuardrailFields>(() => emptyGuardrailFields());
  const [result, setResult] = useState<GuardrailOutcome | null>(null);
  const [example, setExample] = useState(false);
  const allowedField = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    function reset() {
      setFields(emptyGuardrailFields());
      setResult(null);
      setExample(false);
      if (allowedField.current) allowedField.current.value = "";
    }
    reset();
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function clearAll() {
    setFields(emptyGuardrailFields());
    setResult(null);
    setExample(false);
  }

  function update(name: TextField, value: string) {
    if (looksLikeSecret(value)) {
      setFields((current) => ({ ...current, [name]: "" }));
      setResult({ kind: "secret" });
      setExample(false);
      return;
    }
    setFields((current) => ({ ...current, [name]: value }));
    setResult(null);
    setExample(false);
  }

  function loadLimits() {
    setFields(exampleGuardrailFields());
    setResult(null);
    setExample(true);
  }

  function loadRequest(next: Partial<GuardrailFields>) {
    const filled = { ...exampleGuardrailFields(), ...next };
    setFields(filled);
    setResult(judgeGuardrails(filled));
    setExample(true);
  }

  function onCheck() {
    setResult(judgeGuardrails(fields));
  }

  return (
    <div className="guardrails-check">
      <p className="unit-note">{copy.unitNote}</p>
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <h3>{copy.limitsTitle}</h3>
      <label className="guardrails-off">
        <input
          type="checkbox"
          checked={fields.off}
          onChange={(event) => {
            setFields((current) => ({ ...current, off: event.target.checked }));
            setResult(null);
            setExample(false);
          }}
        />
        {copy.offLabel}
      </label>
      <Field
        id="guard-daily"
        label={copy.dailyLabel}
        value={fields.dailyCap}
        placeholder={copy.dailyPlaceholder}
        onChange={(value) => update("dailyCap", value)}
      />
      <Field
        id="guard-spent"
        label={copy.spentLabel}
        value={fields.spentToday}
        placeholder={copy.spentPlaceholder}
        onChange={(value) => update("spentToday", value)}
      />
      <label htmlFor="guard-allowed">{copy.allowedLabel}</label>
      <textarea
        id="guard-allowed"
        ref={allowedField}
        name="qss-guard-allowed"
        className="checker-input"
        value={fields.allowedText}
        onChange={(event) => update("allowedText", event.target.value)}
        placeholder={copy.allowedPlaceholder}
        rows={3}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <Field
        id="guard-delay"
        label={copy.delayLabel}
        value={fields.delayMinutes}
        placeholder={copy.delayPlaceholder}
        onChange={(value) => update("delayMinutes", value)}
      />
      <Field
        id="guard-approve"
        label={copy.approveLabel}
        value={fields.approveAbove}
        placeholder={copy.approvePlaceholder}
        onChange={(value) => update("approveAbove", value)}
      />
      <h3>{copy.requestTitle}</h3>
      <Field
        id="guard-amount"
        label={copy.amountLabel}
        value={fields.amount}
        placeholder={copy.amountPlaceholder}
        onChange={(value) => update("amount", value)}
      />
      <Field
        id="guard-recipient"
        label={copy.recipientLabel}
        value={fields.recipient}
        placeholder={copy.recipientPlaceholder}
        onChange={(value) => update("recipient", value)}
      />
      <div className="scam-actions">
        <button type="button" className="button" onClick={onCheck}>
          {copy.button}
        </button>
        {anyGuardrailText(fields) ? (
          <button type="button" className="button button-quiet" onClick={clearAll}>
            {copy.clearButton}
          </button>
        ) : null}
      </div>
      <div className="sign-examples" aria-label={copy.examplesLabel}>
        <button type="button" className="sample-chip" onClick={loadLimits}>
          {copy.exampleMark}: {copy.exampleLimits}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => loadRequest({ amount: "8", recipient: EXAMPLE_SHOP })}
        >
          {copy.exampleMark}: {copy.exampleSmall}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => loadRequest({ amount: "25", recipient: EXAMPLE_SHOP })}
        >
          {copy.exampleMark}: {copy.exampleHeld}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => loadRequest({ amount: "8", recipient: EXAMPLE_UNKNOWN })}
        >
          {copy.exampleMark}: {copy.exampleUnknown}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => loadRequest({ amount: "45", recipient: EXAMPLE_SHOP })}
        >
          {copy.exampleMark}: {copy.exampleDaily}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() => loadRequest({ off: true, amount: "8", recipient: EXAMPLE_SHOP })}
        >
          {copy.exampleMark}: {copy.exampleOff}
        </button>
        <button
          type="button"
          className="sample-chip"
          onClick={() =>
            loadRequest({ delayMinutes: "0", amount: "8", recipient: EXAMPLE_SHOP })
          }
        >
          {copy.exampleMark}: {copy.exampleOpen}
        </button>
      </div>
      {result ? <GuardrailResult result={result} copy={copy} locale={locale} secretHref={secretHref} /> : null}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={`qss-${id}`}
        className="checker-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode="decimal"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
    </>
  );
}

function GuardrailResult({
  result,
  copy,
  locale,
  secretHref,
}: {
  result: GuardrailOutcome;
  copy: GuardrailsSimulatorCopy;
  locale: Locale;
  secretHref: string;
}) {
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

  if (result.kind === "empty" || result.kind === "invalid") {
    const text =
      result.kind === "empty"
        ? copy.empty
        : result.field === "amount"
          ? copy.invalidAmount
          : result.field === "cap"
            ? copy.invalidCap
            : result.field === "spent"
              ? copy.invalidSpent
              : result.field === "delay"
                ? copy.invalidDelay
                : result.field === "approve"
                  ? copy.invalidApprove
                  : result.field === "recipient"
                    ? copy.invalidRecipient
                    : copy.invalidAllowed;
    return (
      <p role="status" className="scam-empty">
        {text}
      </p>
    );
  }

  const view =
    result.kind === "allowed"
      ? { tone: "neutral", title: copy.allowedTitle, body: copy.allowedBody }
      : result.kind === "held"
        ? { tone: "warn", title: copy.heldTitle, body: copy.heldBody }
        : result.kind === "delayed"
          ? {
              tone: "warn",
              title: copy.delayedTitle,
              body: copy.delayedBody.replace("{minutes}", String(result.minutes)),
            }
          : result.reason === "off"
            ? { tone: "danger", title: copy.stoppedOffTitle, body: copy.stoppedOffBody }
            : result.reason === "recipient"
              ? {
                  tone: "danger",
                  title: copy.stoppedRecipientTitle,
                  body: copy.stoppedRecipientBody,
                }
              : { tone: "danger", title: copy.stoppedDailyTitle, body: copy.stoppedDailyBody };

  return (
    <div className={`callout ${view.tone}`} role="status">
      <h2>{view.title}</h2>
      <p>{view.body}</p>
    </div>
  );
}
