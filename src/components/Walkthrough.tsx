"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AddressChecker } from "@/components/AddressChecker";
import { NotifySignup } from "@/components/NotifySignup";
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

export function Walkthrough() {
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

  const current = WALKTHROUGH_STEPS[step - 1];
  const atStart = step === 1;
  const atEnd = step === WALKTHROUGH_STEPS.length;

  return (
    <article className="page walkthrough" id="walkthrough">
      <p className="soon-banner walk-live">Available now</p>
      <h1>Walk me through it</h1>
      <p className="lead">
        A short, calm tour. Nothing here connects to your wallet. You can
        leave and come back. Your place is saved on this device only. We
        don&rsquo;t send it anywhere.
      </p>

      <nav className="walk-progress" aria-label="Guide steps">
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
                  aria-label={`Step ${number} of ${WALKTHROUGH_STEPS.length}: ${item.title}`}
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
            Step {step} of {WALKTHROUGH_STEPS.length}
          </span>
          {current.title}
        </h2>
        <StepBody stepId={current.id} verdict={verdict} onResult={onResult} />
        <div className="walk-nav">
          <button
            type="button"
            className="button secondary"
            onClick={() => goTo(previousStep(step))}
            disabled={atStart}
          >
            Back
          </button>
          {atEnd ? (
            <button
              type="button"
              className="button"
              onClick={() => goTo(1)}
            >
              Start over
            </button>
          ) : (
            <button
              type="button"
              className="button"
              onClick={() => goTo(nextStep(step))}
            >
              Next
            </button>
          )}
        </div>
      </section>
    </article>
  );
}

function StepBody({
  stepId,
  verdict,
  onResult,
}: {
  stepId: (typeof WALKTHROUGH_STEPS)[number]["id"];
  verdict: AccountKind | null;
  onResult: (kind: AccountKind) => void;
}) {
  if (stepId === "happening") return <StepHappening />;
  if (stepId === "address") return <StepAddress />;
  if (stepId === "check") return <StepCheck onResult={onResult} />;
  if (stepId === "means") return <StepMeans verdict={verdict} />;
  if (stepId === "now") return <StepNow />;
  if (stepId === "later") return <StepLater />;
  return <StepDone />;
}

function StepHappening() {
  return (
    <>
      <p>
        Your wallet has a secret. That secret proves the wallet is yours. The
        address is the public name of the wallet. It is a long code that
        starts with 0x. People can see an address. That is fine.
      </p>
      <p>
        Today&rsquo;s wallets use a kind of math lock. A very large quantum
        computer, someday, might be able to open that lock if it can see the
        public half of the key. No computer like that exists today. Your
        money is safe today. There is no rush.
      </p>
      <p>
        Ethereum and Base are planning stronger locks. Those dates are
        targets, not promises. When the time comes, the move will be explained
        in plain words. It will not arrive as a surprise countdown.
      </p>
      <div className="callout good">
        <p>
          <strong>We will never ask for your seed phrase or private key.</strong>{" "}
          A seed phrase is the list of words that can open your wallet. Keep
          it to yourself.
        </p>
      </div>
    </>
  );
}

function StepAddress() {
  return (
    <>
      <p>
        An address is safe to copy. It is how people send funds to you. It is
        not a password.
      </p>
      <p>
        A seed phrase is different. It is usually 12 or 24 words. It is the
        master key. Never type it into a website, including this one. Never
        send it in a chat, an email, or a form.
      </p>
      <h3>How to copy an address</h3>
      <ol>
        <li>Open your wallet app on your phone or computer.</li>
        <li>Look for Receive, your account name, or a Copy button.</li>
        <li>Copy the long code that starts with 0x.</li>
        <li>Come back here and paste it on the next step.</li>
      </ol>
      <p>
        You do not connect your wallet to this site. We only read public
        information. If you are not sure which code is the address, stop and
        ask someone you trust. Do not share the word list.
      </p>
    </>
  );
}

function StepCheck({ onResult }: { onResult: (kind: AccountKind) => void }) {
  return (
    <>
      <p>
        Paste the address you copied. We look at two networks only: Ethereum
        and Base. The check is read-only. We never ask you to connect a
        wallet, and we never ask for a seed phrase or private key.
      </p>
      <AddressChecker onResult={onResult} />
      <p>
        If the result says the key is not visible here, that only covers those
        two networks. The next step explains every result in plain words.
      </p>
    </>
  );
}

function StepMeans({ verdict }: { verdict: AccountKind | null }) {
  return (
    <>
      <p>
        Read the card that matches what you just saw. If you have not checked
        yet, use Back. All three results are okay. None of them means
        something is broken.
      </p>
      <Branch
        yours={verdict === "fresh"}
        title="Not visible on Ethereum or Base"
      >
        <p>
          This address has not sent a transaction on those two networks. That
          is a gentle head start there. If you used this wallet on another
          network, or signed a message or an approval, the key may already be
          visible. That is okay.{" "}
          <Link href="/faq/#elsewhere">Why that can happen</Link>.
        </p>
      </Branch>
      <Branch yours={verdict === "exposed-eoa"} title="The key is visible">
        <p>
          This is completely normal. Almost every wallet that has been used
          looks like this. Nothing is broken. No computer today can take the
          funds from a visible key. There is nothing you must do right now.
        </p>
      </Branch>
      <Branch yours={verdict === "contract"} title="This is a smart wallet">
        <p>
          A program holds the rules, not one key by itself. The people who
          approve payments matter. A wallet that uses a fingerprint or face
          login is not automatically ready for the future change. Many smart
          wallets can change who may sign later, without moving the funds.{" "}
          <Link href="/faq/#passkeys">A short note on that</Link>.
        </p>
      </Branch>
    </>
  );
}

function Branch({
  yours,
  title,
  children,
}: {
  yours: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`walk-branch${yours ? " is-yours" : ""}`}>
      <h3>
        {title}
        {yours && <span className="walk-yours"> This matches your check</span>}
      </h3>
      {children}
    </section>
  );
}

function StepNow() {
  return (
    <>
      <p>Small habits are enough. No big move today.</p>
      <ul>
        <li>
          For savings you will not touch for a long time, a quiet address that
          only receives is a gentle head start. An everyday address that you
          spend from will show its key. That is normal.
        </li>
        <li>
          If you use a smart wallet or a shared wallet, create it on the
          network before you send a lot of money to it. The{" "}
          <Link href="/faq/#deploy-first">FAQ explains why</Link>, calmly.
        </li>
        <li>
          Watch for scams. A real update never asks for your seed phrase. If a
          message says &ldquo;quantum upgrade&rdquo; and rushes you, pause.
          Read the <Link href="/safety/">safety guide</Link>.
        </li>
      </ul>
      <p>
        More habits, still with no rush, are in{" "}
        <Link href="/paths/keep-me-safe/">keep me safe meanwhile</Link>.
      </p>
    </>
  );
}

function StepLater() {
  return (
    <>
      <p>
        When Ethereum and Base are ready, you will likely move to a new kind
        of account. We will explain that in plain words when it is real.
        Until then, there is nothing you must do.
      </p>
      <p>
        Dates you may hear are targets, not promises. Confirm anything
        important on the networks&rsquo; own sites.
      </p>
      <p>
        If you want a person you trust beside you later,{" "}
        <Link href="/paths/bring-someone/">Bring someone I trust</Link> is
        still being built. You can read what it will offer. It is not ready
        today.
      </p>
    </>
  );
}

function StepDone() {
  return (
    <>
      <div className="callout good">
        <p>
          You know what is changing. You know how to check an address. You
          know there is no rush. That is the whole job for today.
        </p>
      </div>
      <p>
        If you want a note when real tools are ready, the sign-up below is a
        preview. It does not save your email yet. It will never ask for a
        seed phrase or a private key.
      </p>
      <NotifySignup />
      <p>
        You can also read{" "}
        <Link href="/paths/keep-me-safe/">keep me safe meanwhile</Link>, the{" "}
        <Link href="/safety/">safety guide</Link>, or the{" "}
        <Link href="/faq/">FAQ</Link>.
      </p>
    </>
  );
}
