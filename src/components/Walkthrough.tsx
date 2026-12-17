"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AddressChecker } from "@/components/AddressChecker";
import { NotifySignup } from "@/components/NotifySignup";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import type { CheckerCopy, NotifyCopy } from "@/i18n/slices";
import type { Messages } from "@/i18n/messages/en";
import type { AccountKind } from "@/lib/check";
import {
  WALKTHROUGH_STEP_KEY,
  WALKTHROUGH_STEPS,
  WALKTHROUGH_VERDICT_KEY,
  clampStep,
  nextStep,
  parseStoredStep,
  parseStoredVerdict,
  previousStep,
} from "@/lib/walkthrough";

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeItem(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private mode can block storage. The guide still works for this visit.
  }
}

export function Walkthrough({
  walk,
  statusLive,
  checker,
  samples,
  ethHost,
  baseHost,
  notify,
  statusSoon,
}: {
  walk: Messages["walk"];
  statusLive: string;
  checker: CheckerCopy["checker"];
  samples: CheckerCopy["samples"];
  ethHost: string;
  baseHost: string;
  notify: NotifyCopy["notify"];
  statusSoon: string;
}) {
  const [step, setStep] = useState(1);
  const [verdict, setVerdict] = useState<AccountKind | null>(null);
  const [ready, setReady] = useState(false);
  const [moveFocus, setMoveFocus] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setStep(parseStoredStep(readItem(WALKTHROUGH_STEP_KEY)));
    setVerdict(parseStoredVerdict(readItem(WALKTHROUGH_VERDICT_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeItem(WALKTHROUGH_STEP_KEY, String(step));
  }, [ready, step]);

  useEffect(() => {
    if (!moveFocus) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    setMoveFocus(false);
  }, [moveFocus, step]);

  const goTo = useCallback((next: number) => {
    setStep(clampStep(next));
    setMoveFocus(true);
  }, []);

  const onResult = useCallback((kind: AccountKind) => {
    setVerdict(kind);
    writeItem(WALKTHROUGH_VERDICT_KEY, kind);
  }, []);

  const copy = walk;
  const current = WALKTHROUGH_STEPS[step - 1];
  const currentCopy = copy.steps[step - 1];
  const atStart = step === 1;
  const atEnd = step === WALKTHROUGH_STEPS.length;

  return (
    <article className="page walkthrough" id="walkthrough">
      <p className="soon-banner walk-live">{statusLive}</p>
      <h1>{copy.title}</h1>
      <p className="lead">{copy.lead}</p>

      <nav className="walk-progress" aria-label={copy.progress}>
        <ol>
          {WALKTHROUGH_STEPS.map((item, index) => {
            const number = index + 1;
            const currentStep = number === step;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="walk-step-jump"
                  aria-current={currentStep ? "step" : undefined}
                  aria-label={`${copy.step} ${number} ${copy.of} ${WALKTHROUGH_STEPS.length}: ${copy.steps[index].title}`}
                  onClick={() => goTo(number)}
                >
                  <span aria-hidden="true">{number}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <section className="walk-panel" aria-labelledby="walk-step-title">
        <h2 id="walk-step-title" tabIndex={-1} ref={headingRef}>
          <span className="walk-count">
            {copy.step} {step} {copy.of} {WALKTHROUGH_STEPS.length}
          </span>
          {currentCopy.title}
        </h2>
        <StepBody
          stepId={current.id}
          stepIndex={step - 1}
          verdict={verdict}
          onResult={onResult}
          walk={walk}
          checker={checker}
          samples={samples}
          ethHost={ethHost}
          baseHost={baseHost}
          notify={notify}
          statusSoon={statusSoon}
        />
        <div className="walk-nav">
          <button
            type="button"
            className="button secondary walk-back"
            onClick={() => goTo(previousStep(step))}
            disabled={atStart}
          >
            {copy.back}
          </button>
          {atEnd ? (
            <button type="button" className="button" onClick={() => goTo(1)}>
              {copy.startOver}
            </button>
          ) : (
            <button
              type="button"
              className="button walk-next"
              onClick={() => goTo(nextStep(step))}
            >
              {copy.next}
            </button>
          )}
        </div>
      </section>
    </article>
  );
}

function StepBody({
  stepId,
  stepIndex,
  verdict,
  onResult,
  walk,
  checker,
  samples,
  ethHost,
  baseHost,
  notify,
  statusSoon,
}: {
  stepId: (typeof WALKTHROUGH_STEPS)[number]["id"];
  stepIndex: number;
  verdict: AccountKind | null;
  onResult: (kind: AccountKind) => void;
  walk: Messages["walk"];
  checker: CheckerCopy["checker"];
  samples: CheckerCopy["samples"];
  ethHost: string;
  baseHost: string;
  notify: NotifyCopy["notify"];
  statusSoon: string;
}) {
  const { locale } = useMessages();
  const copy = walk.steps[stepIndex];

  return (
    <>
      <p>
        <RichText locale={locale} text={copy.body} />
      </p>
      {stepId === "check" ? (
        <AddressChecker
          onResult={onResult}
          checker={checker}
          samples={samples}
          ethHost={ethHost}
          baseHost={baseHost}
        />
      ) : null}
      {stepId === "means" && "branches" in copy && copy.branches
        ? copy.branches.map((branch) => (
            <section
              key={branch.kind}
              className={`walk-branch${verdict === branch.kind ? " is-yours" : ""}`}
            >
              <h3>
                {branch.title}
                {verdict === branch.kind ? (
                  <span className="walk-yours">
                    {" "}
                    {walk.yours}
                  </span>
                ) : null}
              </h3>
              <p>
                <RichText locale={locale} text={branch.body} />
              </p>
            </section>
          ))
        : null}
      {stepId === "done" ? <NotifySignup notify={notify} statusSoon={statusSoon} /> : null}
    </>
  );
}
