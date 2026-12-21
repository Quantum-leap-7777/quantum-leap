"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import { MIGRATION_EXAMPLE, checkScam, type FindingCode, type ScamResult } from "@/lib/scamCheck";
import {
  arriveEmpty,
  clearBox,
  editBox,
  isShownExample,
  showExample,
  type CheckBox,
} from "@/lib/checkBox";

const MESSAGE_EXAMPLES = [MIGRATION_EXAMPLE];

export type ScamCheckerCopy = {
  label: string;
  steps: readonly string[];
  placeholder: string;
  button: string;
  clearButton: string;
  exampleNote: string;
  empty: string;
  warningsTitle: string;
  clearTitle: string;
  clearBody: string;
  secretTitle: string;
  secretBody: string;
  secretLink: string;
  habit: string;
  helpLink: string;
  reasons: Record<FindingCode, string>;
  exampleMark: string;
  exampleMigration: string;
};

/**
 * The check runs in the browser. Nothing is sent, and nothing is stored.
 * The box starts empty, and a restored page clears it again.
 * A seed phrase or a private key is cleared and is not checked further.
 */
export function ScamChecker({
  copy,
  helpHref,
  secretHref,
}: {
  copy: ScamCheckerCopy;
  helpHref: string;
  secretHref: string;
}) {
  const { locale } = useMessages();
  const [box, setBox] = useState<CheckBox<ScamResult>>(() => arriveEmpty());
  const field = useRef<HTMLTextAreaElement>(null);
  const example = isShownExample(box.text, MESSAGE_EXAMPLES);

  useEffect(() => {
    function reset() {
      setBox(arriveEmpty());
      if (field.current) field.current.value = "";
    }
    reset();
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function onCheck() {
    const outcome = checkScam(box.text);
    if (outcome.kind === "secret") {
      setBox({ text: "", result: outcome });
      return;
    }
    setBox({ text: box.text, result: outcome });
  }

  return (
    <div className="scam-check">
      <ol className="scam-steps">
        {copy.steps.map((step) => (
          <li key={step}>
            <RichText text={step} locale={locale} />
          </li>
        ))}
      </ol>
      <label htmlFor="scam-input">{copy.label}</label>
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <textarea
        id="scam-input"
        ref={field}
        name="qss-link-paste"
        className="checker-input scam-input"
        value={box.text}
        onChange={(event) => {
          const next = event.target.value;
          if (checkScam(next).kind === "secret") {
            setBox({ text: "", result: { kind: "secret" } });
            return;
          }
          setBox((current) => editBox(current, next, MESSAGE_EXAMPLES));
        }}
        placeholder={copy.placeholder}
        rows={4}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <div className="scam-actions">
        <button type="button" className="button" onClick={onCheck}>
          {copy.button}
        </button>
        {box.text ? (
          <button type="button" className="button button-quiet" onClick={() => setBox(clearBox())}>
            {copy.clearButton}
          </button>
        ) : null}
      </div>
      <div className="sign-examples">
        <button
          type="button"
          className="sample-chip"
          onClick={() => setBox(showExample(MIGRATION_EXAMPLE, checkScam(MIGRATION_EXAMPLE)))}
        >
          {copy.exampleMark}: {copy.exampleMigration}
        </button>
      </div>
      {box.result ? (
        <ScamResultView
          result={box.result}
          copy={copy}
          helpHref={helpHref}
          secretHref={secretHref}
          example={example}
        />
      ) : null}
    </div>
  );
}

function ScamResultView({
  result,
  copy,
  helpHref,
  secretHref,
  example,
}: {
  result: ScamResult;
  copy: ScamCheckerCopy;
  helpHref: string;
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
        <Habit copy={copy} helpHref={helpHref} />
      </div>
    );
  }

  if (result.kind === "empty") {
    return (
      <p role="status" className="scam-empty">
        {copy.empty}
      </p>
    );
  }

  if (result.kind === "clear") {
    return (
      <div className="callout neutral" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.clearTitle}</h2>
        <p>{copy.clearBody}</p>
        <Habit copy={copy} helpHref={helpHref} />
      </div>
    );
  }

  return (
    <div className="callout warn" role="status">
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <h2>{copy.warningsTitle}</h2>
      <ul className="scam-findings">
        {result.findings.map((finding) => (
          <li key={`${finding.code}:${finding.target ?? ""}`}>
            {finding.target ? <span className="scam-target">{finding.target}</span> : null}
            <span>
              <RichText text={copy.reasons[finding.code]} locale={locale} />
            </span>
          </li>
        ))}
      </ul>
      <Habit copy={copy} helpHref={helpHref} />
    </div>
  );
}

function Habit({ copy, helpHref }: { copy: ScamCheckerCopy; helpHref: string }) {
  const { locale } = useMessages();
  return (
    <>
      <p>
        <RichText text={copy.habit} locale={locale} />
      </p>
      <p>
        <Link href={helpHref}>{copy.helpLink}</Link>
      </p>
    </>
  );
}
