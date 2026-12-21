"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import type { FindingCode } from "@/lib/scamCheck";
import {
  arriveEmpty,
  clearBox,
  editBox,
  isShownExample,
  showExample,
  type CheckBox,
} from "@/lib/checkBox";
import {
  AMOUNT_UNLIMITED,
  SIGN_EXAMPLES,
  explainSign,
  refuseSignPaste,
  type SignFactCode,
  type SignFlag,
  type SignResult,
  type SignSummary,
} from "@/lib/signExplain";

const SIGN_EXAMPLE_TEXTS = [
  SIGN_EXAMPLES.unlimitedApprove,
  SIGN_EXAMPLES.nftAll,
  SIGN_EXAMPLES.permit,
];

export type SignCheckerCopy = {
  label: string;
  placeholder: string;
  button: string;
  steps: readonly string[];
  clearButton: string;
  exampleNote: string;
  examplesLabel: string;
  exampleApprove: string;
  exampleNft: string;
  examplePermit: string;
  empty: string;
  high: string;
  caution: string;
  note: string;
  unlimitedAmount: string;
  summaries: Record<SignSummary, string>;
  facts: Record<SignFactCode, string>;
  flags: Record<SignFlag, string>;
  reasons: Record<FindingCode, string>;
};

type SecretCopy = {
  secretTitle: string;
  secretBody: string;
  secretLink: string;
  habit: string;
  helpLink: string;
  exampleMark: string;
};

/**
 * The explanation runs in the browser. Nothing is sent, and nothing is stored.
 * A seed phrase or a bare private key is cleared as soon as it is pasted.
 */
export function SignChecker({
  copy,
  secret,
  helpHref,
  secretHref,
}: {
  copy: SignCheckerCopy;
  secret: SecretCopy;
  helpHref: string;
  secretHref: string;
}) {
  const { locale } = useMessages();
  const [box, setBox] = useState<CheckBox<SignResult>>(() => arriveEmpty());
  const field = useRef<HTMLTextAreaElement>(null);
  const example = isShownExample(box.text, SIGN_EXAMPLE_TEXTS);

  useEffect(() => {
    function reset() {
      setBox(arriveEmpty());
      if (field.current) field.current.value = "";
    }
    reset();
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  function read(next: string) {
    if (refuseSignPaste(next)) {
      setBox({ text: "", result: { kind: "secret" } });
      return;
    }
    setBox(showExample(next, explainSign(next)));
  }

  function onCheck() {
    if (refuseSignPaste(box.text)) {
      setBox({ text: "", result: { kind: "secret" } });
      return;
    }
    setBox({ text: box.text, result: explainSign(box.text) });
  }

  return (
    <div className="scam-check sign-check">
      <ol className="scam-steps">
        {copy.steps.map((step) => (
          <li key={step}>
            <RichText text={step} locale={locale} />
          </li>
        ))}
      </ol>
      <label htmlFor="sign-input">{copy.label}</label>
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <textarea
        id="sign-input"
        ref={field}
        name="qss-sign-paste"
        className="checker-input scam-input"
        value={box.text}
        onChange={(event) => {
          const next = event.target.value;
          if (refuseSignPaste(next)) {
            setBox({ text: "", result: { kind: "secret" } });
            return;
          }
          setBox((current) => editBox(current, next, SIGN_EXAMPLE_TEXTS));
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
      <div className="sign-examples" aria-label={copy.examplesLabel}>
        <ExampleButton
          mark={secret.exampleMark}
          label={copy.exampleApprove}
          onPick={() => read(SIGN_EXAMPLES.unlimitedApprove)}
        />
        <ExampleButton
          mark={secret.exampleMark}
          label={copy.exampleNft}
          onPick={() => read(SIGN_EXAMPLES.nftAll)}
        />
        <ExampleButton
          mark={secret.exampleMark}
          label={copy.examplePermit}
          onPick={() => read(SIGN_EXAMPLES.permit)}
        />
      </div>
      {box.result ? (
        <SignResultView
          result={box.result}
          copy={copy}
          secret={secret}
          helpHref={helpHref}
          secretHref={secretHref}
          example={example}
        />
      ) : null}
    </div>
  );
}

function ExampleButton({
  mark,
  label,
  onPick,
}: {
  mark: string;
  label: string;
  onPick: () => void;
}) {
  return (
    <button type="button" className="sample-chip" onClick={onPick}>
      {mark}: {label}
    </button>
  );
}

function SignResultView({
  result,
  copy,
  secret,
  helpHref,
  secretHref,
  example,
}: {
  result: SignResult;
  copy: SignCheckerCopy;
  secret: SecretCopy;
  helpHref: string;
  secretHref: string;
  example: boolean;
}) {
  const { locale } = useMessages();

  if (result.kind === "secret") {
    return (
      <div className="callout danger" role="status">
        <h2>{secret.secretTitle}</h2>
        <p>
          <RichText text={secret.secretBody} locale={locale} />
        </p>
        <p>
          <Link href={secretHref}>{secret.secretLink}</Link>
        </p>
        <p>
          <RichText text={secret.habit} locale={locale} />
        </p>
        <p>
          <Link href={helpHref}>{secret.helpLink}</Link>
        </p>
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

  if (result.kind === "malformed") {
    return (
      <div className="callout warn" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.caution}</h2>
        <p>{copy.summaries.incomplete}</p>
      </div>
    );
  }

  if (result.kind === "message") {
    return (
      <div className="callout warn" role="status">
        {example ? <p className="example-note">{copy.exampleNote}</p> : null}
        <h2>{copy.caution}</h2>
        <p>{copy.summaries.notSigning}</p>
        <ul className="scam-findings">
          {result.findings.map((finding) => (
            <li key={`${finding.code}:${finding.target ?? ""}`}>
              {finding.target ? (
                <span className="scam-target">
                  <bdi dir="ltr">{finding.target}</bdi>
                </span>
              ) : null}
              <span>
                <RichText text={copy.reasons[finding.code]} locale={locale} />
              </span>
            </li>
          ))}
        </ul>
        <p>
          <RichText text={secret.habit} locale={locale} />
        </p>
      </div>
    );
  }

  const toneClass = result.tone === "high" ? "danger" : result.tone === "note" ? "neutral" : "warn";
  const toneLabel =
    result.tone === "high" ? copy.high : result.tone === "note" ? copy.note : copy.caution;

  return (
    <div className={`callout ${toneClass}`} role="status">
      {example ? <p className="example-note">{copy.exampleNote}</p> : null}
      <h2>{toneLabel}</h2>
      <p>{copy.summaries[result.summary]}</p>
      {result.facts.length > 0 ? (
        <dl className="sign-facts">
          {result.facts.map((fact) => (
            <div key={`${fact.code}:${fact.value}`}>
              <dt>{copy.facts[fact.code]}</dt>
              <dd>
                {fact.code === "amount" && fact.value === AMOUNT_UNLIMITED ? (
                  copy.unlimitedAmount
                ) : (
                  <bdi dir="ltr">{fact.value}</bdi>
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {result.flags
        .filter((flag) => flag !== "unlimited")
        .map((flag) => (
          <p key={flag}>{copy.flags[flag]}</p>
        ))}
    </div>
  );
}
