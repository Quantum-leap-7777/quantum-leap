"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { RichText } from "@/i18n/RichText";
import { getMessages } from "@/i18n/messages";
import { localeFromPath } from "@/i18n/locales";

export function MiniGuide() {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname) ?? "en";
  const copy = getMessages(locale).mini;
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const lastStep = step === copy.steps.length - 1;
  const current = copy.steps[step];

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
        <span className="mini-guide-toggle-title">{copy.toggle}</span>
        <span className="mini-guide-toggle-hint">
          {open ? copy.close : copy.hint}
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
          aria-label={`${copy.step} ${step + 1} ${copy.of} ${copy.steps.length}: ${current.title}`}
        >
          <p className="mini-guide-progress">
            {copy.step} {step + 1} {copy.of} {copy.steps.length}
          </p>
          <h3>{current.title}</h3>
          <p>
            <RichText locale={locale} text={current.body} />
          </p>
          <div className="mini-guide-nav">
            <button
              type="button"
              className="button secondary walk-back"
              onClick={() => setStep((value) => Math.max(0, value - 1))}
              disabled={step === 0}
            >
              {copy.back}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => setOpen(false)}
            >
              {copy.skip}
            </button>
            <button
              type="button"
              className="button walk-next"
              onClick={() => {
                if (lastStep) setOpen(false);
                else setStep((value) => value + 1);
              }}
            >
              {lastStep ? copy.close : copy.next}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
