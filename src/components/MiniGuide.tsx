"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * Optional, skippable 3-step mini-guide for first-time visitors. Collapsed by
 * default so experienced users go straight to the checker. Plain buttons and
 * a labeled region keep it keyboard- and screen-reader-friendly; no state
 * leaves the page.
 */

const STEP_TITLES = [
  "How public keys work",
  "Real upgrade vs. scam",
  "What you can do right now",
];

export function MiniGuide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const lastStep = step === STEP_TITLES.length - 1;

  return (
    <div className="mini-guide">
      <button
        type="button"
        className="mini-guide-toggle"
        aria-expanded={open}
        aria-controls="mini-guide-panel"
        onClick={() => {
          setOpen((wasOpen) => !wasOpen);
          setStep(0);
        }}
      >
        <span className="mini-guide-toggle-title">
          New to this? Take the 3-step mini-guide
        </span>
        <span className="mini-guide-toggle-hint">
          {open ? "Hide the guide" : "About one minute — or skip straight to the checker below"}
        </span>
        <svg
          className={`mini-guide-chevron${open ? " open" : ""}`}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <section
          id="mini-guide-panel"
          className="mini-guide-panel"
          aria-label={`Mini-guide, step ${step + 1} of 3: ${STEP_TITLES[step]}`}
        >
          <p className="mini-guide-progress">
            Step {step + 1} of 3
            <span className="mini-guide-dots" aria-hidden="true">
              {STEP_TITLES.map((title, index) => (
                <span
                  key={title}
                  className={`mini-guide-dot${index === step ? " active" : ""}`}
                />
              ))}
            </span>
          </p>
          <h3>{STEP_TITLES[step]}</h3>

          {step === 0 && <StepKeys />}
          {step === 1 && <StepScams />}
          {step === 2 && <StepNext />}

          <div className="mini-guide-nav">
            <button
              type="button"
              className="button secondary"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Back
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                if (lastStep) {
                  setOpen(false);
                  setStep(0);
                } else {
                  setStep((s) => s + 1);
                }
              }}
            >
              {lastStep ? "Done — close the guide" : "Next"}
            </button>
            <button
              type="button"
              className="mini-guide-skip"
              onClick={() => {
                setOpen(false);
                setStep(0);
              }}
            >
              Skip for now
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function StepKeys() {
  return (
    <>
      <p>
        Your wallet has two parts: a <strong>private key</strong> (the secret
        that spends your money — never shared with anyone) and a{" "}
        <strong>public key</strong> (safe to show, like an account number).
        Your address is a shortened <em>fingerprint</em> of the public key.
      </p>
      <div className="key-visual" role="img" aria-label="Comparison: an address that has only received keeps its key hidden; an address that has sent once has a visible key. Visible does not mean unsafe today.">
        <div className="key-visual-box hidden-key">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          <strong>Only received</strong>
          <span>Key stays hidden</span>
        </div>
        <span className="key-visual-vs" aria-hidden="true">
          vs.
        </span>
        <div className="key-visual-box visible-key">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 7.6-1.4" />
          </svg>
          <strong>Sent once</strong>
          <span>Key becomes visible</span>
        </div>
      </div>
      <p>
        The full public key is published when an address{" "}
        <strong>sends</strong> a transaction. A message you sign, or the same
        wallet on another network, can show it too. A{" "}
        <strong>visible key is not unsafe today</strong> — nearly every active
        wallet has one. It only matters for the long run, because a large
        future quantum computer might work backwards from a public key.
        That&rsquo;s what networks are calmly preparing for.
      </p>
    </>
  );
}

function StepScams() {
  return (
    <>
      <p>
        The real risk right now isn't quantum computers — it's people using
        quantum <em>headlines</em> to scare you. Two simple rules protect you
        from almost all of it:
      </p>
      <ul>
        <li>
          <strong>A real upgrade never asks for your seed phrase</strong> or
          private key — not to “verify”, “sync”, or “migrate” anything. Anyone
          who asks is stealing.
        </li>
        <li>
          <strong>A real upgrade never rushes you.</strong> Countdown clocks,
          “migrate within 48 hours”, and surprise DMs are scam fingerprints.
          Genuine changes are announced publicly, months ahead, on official
          sites you visit yourself.
        </li>
      </ul>
      <p>
        When in doubt, check the official sources —{" "}
        <a href="https://base.org" target="_blank" rel="noopener noreferrer">
          base.org
        </a>
        ,{" "}
        <a href="https://ethereum.org" target="_blank" rel="noopener noreferrer">
          ethereum.org
        </a>
        ,{" "}
        <a href="https://safe.global" target="_blank" rel="noopener noreferrer">
          safe.global
        </a>{" "}
        — or our <Link href="/safety/">safety guide</Link>.
      </p>
    </>
  );
}

function StepNext() {
  return (
    <>
      <p>
        Nothing needs to happen today — but if you'd like to see where you
        stand, you can do two things right now, both free and read-only:
      </p>
      <ul>
        <li>
          <strong>Run a check.</strong> Paste any public address below, or
          press one of the sample buttons to see how results look on real
          public examples first. Nothing connects to your wallet.
        </li>
        <li>
          <strong>Pick a path at your own pace.</strong> From “keep me safe
          meanwhile” (available today) to a full migration wizard (coming
          later) — see <Link href="/paths/">the five paths</Link>.
        </li>
      </ul>
      <p>
        That's the whole guide. Remember the golden rule: we — and any real
        migration — will never ask for your seed phrase or private key.
      </p>
    </>
  );
}
