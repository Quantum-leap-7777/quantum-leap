"use client";

import { useState } from "react";
import Link from "next/link";
import { MIGRATION_EXAMPLE, checkScam, type FindingCode, type ScamResult } from "@/lib/scamCheck";

export type ScamCheckerCopy = {
  label: string;
  placeholder: string;
  button: string;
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
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScamResult | null>(null);

  function onCheck() {
    const outcome = checkScam(text);
    if (outcome.kind === "secret") setText("");
    setResult(outcome);
  }

  return (
    <div className="scam-check">
      <label htmlFor="scam-input">{copy.label}</label>
      <textarea
        id="scam-input"
        className="checker-input scam-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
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
      <div className="sign-examples">
        <button
          type="button"
          className="sample-chip"
          onClick={() => {
            setText(MIGRATION_EXAMPLE);
            setResult(checkScam(MIGRATION_EXAMPLE));
          }}
        >
          {copy.exampleMark}: {copy.exampleMigration}
        </button>
      </div>
      {result ? (
        <ScamResultView result={result} copy={copy} helpHref={helpHref} secretHref={secretHref} />
      ) : null}
    </div>
  );
}

function ScamResultView({
  result,
  copy,
  helpHref,
  secretHref,
}: {
  result: ScamResult;
  copy: ScamCheckerCopy;
  helpHref: string;
  secretHref: string;
}) {
  if (result.kind === "secret") {
    return (
      <div className="callout danger" role="status">
        <h2>{copy.secretTitle}</h2>
        <p>{copy.secretBody}</p>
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
        <h2>{copy.clearTitle}</h2>
        <p>{copy.clearBody}</p>
        <Habit copy={copy} helpHref={helpHref} />
      </div>
    );
  }

  return (
    <div className="callout warn" role="status">
      <h2>{copy.warningsTitle}</h2>
      <ul className="scam-findings">
        {result.findings.map((finding) => (
          <li key={`${finding.code}:${finding.target ?? ""}`}>
            {finding.target ? <span className="scam-target">{finding.target}</span> : null}
            <span>{copy.reasons[finding.code]}</span>
          </li>
        ))}
      </ul>
      <Habit copy={copy} helpHref={helpHref} />
    </div>
  );
}

function Habit({ copy, helpHref }: { copy: ScamCheckerCopy; helpHref: string }) {
  return (
    <>
      <p>{copy.habit}</p>
      <p>
        <Link href={helpHref}>{copy.helpLink}</Link>
      </p>
    </>
  );
}
