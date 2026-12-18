"use client";

import { useState } from "react";
import Link from "next/link";
import type { FindingCode } from "@/lib/scamCheck";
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

export type SignCheckerCopy = {
  label: string;
  placeholder: string;
  button: string;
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
  const [text, setText] = useState("");
  const [result, setResult] = useState<SignResult | null>(null);

  function read(next: string) {
    if (refuseSignPaste(next)) {
      setText("");
      setResult({ kind: "secret" });
      return;
    }
    setText(next);
    setResult(explainSign(next));
  }

  function onCheck() {
    read(text);
  }

  return (
    <div className="scam-check sign-check">
      <label htmlFor="sign-input">{copy.label}</label>
      <textarea
        id="sign-input"
        className="checker-input scam-input"
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          if (refuseSignPaste(next)) {
            setText("");
            setResult({ kind: "secret" });
            return;
          }
          setText(next);
        }}
        placeholder={copy.placeholder}
        rows={4}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <button type="button" className="button" onClick={onCheck}>
        {copy.button}
      </button>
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
      {result ? (
        <SignResultView
          result={result}
          copy={copy}
          secret={secret}
          helpHref={helpHref}
          secretHref={secretHref}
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
}: {
  result: SignResult;
  copy: SignCheckerCopy;
  secret: SecretCopy;
  helpHref: string;
  secretHref: string;
}) {
  if (result.kind === "secret") {
    return (
      <div className="callout danger" role="status">
        <h2>{secret.secretTitle}</h2>
        <p>{secret.secretBody}</p>
        <p>
          <Link href={secretHref}>{secret.secretLink}</Link>
        </p>
        <p>{secret.habit}</p>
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
        <h2>{copy.caution}</h2>
        <p>{copy.summaries.incomplete}</p>
      </div>
    );
  }

  if (result.kind === "message") {
    return (
      <div className="callout warn" role="status">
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
              <span>{copy.reasons[finding.code]}</span>
            </li>
          ))}
        </ul>
        <p>{secret.habit}</p>
      </div>
    );
  }

  const toneClass = result.tone === "high" ? "danger" : result.tone === "note" ? "neutral" : "warn";
  const toneLabel =
    result.tone === "high" ? copy.high : result.tone === "note" ? copy.note : copy.caution;

  return (
    <div className={`callout ${toneClass}`} role="status">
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
