"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { WelcomeArt } from "@/components/WelcomeArt";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import { dirFor } from "@/i18n/locales";
import { INTRO_EVENT, introKeyAction, introMove, introSwipe } from "@/lib/welcomeIntro";

/**
 * Five short slides before the app on a first visit.
 * Without JavaScript the same slides are a normal stacked section.
 * The safety banner stays above this, in the page chrome.
 */
export function WelcomeIntro({ children }: { children: React.ReactNode }) {
  const { locale, messages } = useMessages();
  const copy = messages.intro;
  const slides = copy.slides;
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const dir = dirFor(locale);

  useLayoutEffect(() => {
    const showing = document.documentElement.classList.contains("intro-open");
    setOpen(showing);
    if (showing) {
      const match = /^#welcome-([1-5])$/.exec(window.location.hash);
      if (match) setIndex(Number(match[1]) - 1);
    }
    setReady(true);
    const onEvent = () => {
      const nextOpen = document.documentElement.classList.contains("intro-open");
      setOpen(nextOpen);
      if (!nextOpen) return;
      pendingFocus.current = true;
      setIndex(0);
      setFocusTick((tick) => tick + 1);
    };
    document.addEventListener(INTRO_EVENT, onEvent);
    return () => document.removeEventListener(INTRO_EVENT, onEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    headingRef.current?.focus();
  }, [open, index, focusTick]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const tag = event.target instanceof Element ? event.target.tagName : null;
      const action = introKeyAction(event.key, dir, tag);
      if (action === "none") return;
      event.preventDefault();
      pendingFocus.current = true;
      setIndex((current) => introMove(current, slides.length, action));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dir, slides.length]);

  function go(next: number) {
    pendingFocus.current = true;
    setIndex(next);
  }

  function onTouchStart(event: React.TouchEvent) {
    const point = event.changedTouches[0];
    if (!point) return;
    touch.current = { x: point.clientX, y: point.clientY };
  }

  function onTouchEnd(event: React.TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start || !open) return;
    const point = event.changedTouches[0];
    if (!point) return;
    const action = introSwipe(point.clientX - start.x, point.clientY - start.y, dir);
    if (action === "none") return;
    pendingFocus.current = true;
    setIndex((current) => introMove(current, slides.length, action));
  }

  return (
    <>
      <section
        id="welcome"
        className={ready ? "welcome-intro is-ready" : "welcome-intro"}
        aria-label={copy.label}
        hidden={ready && !open ? true : undefined}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {slides.map((slide, slideIndex) => {
          const number = slideIndex + 1;
          const last = slideIndex === slides.length - 1;
          const inactive = ready && open && slideIndex !== index;
          return (
            <article
              key={slide.id}
              id={`welcome-${number}`}
              className={slideIndex === index ? "welcome-slide is-current" : "welcome-slide"}
              hidden={inactive ? true : undefined}
              aria-hidden={inactive ? true : undefined}
            >
              <div className="welcome-art" aria-hidden="true">
                <WelcomeArt name={slide.id} />
              </div>
              <h1
                tabIndex={-1}
                ref={slideIndex === index ? headingRef : undefined}
              >
                {slide.title}
              </h1>
              {slide.body.map((paragraph) => (
                <p key={paragraph}>
                  <RichText text={paragraph} locale={locale} />
                </p>
              ))}
              <div className="welcome-controls" data-read="skip">
                <a className="welcome-skip" href="#main" data-intro-dismiss="">
                  {copy.skip}
                </a>
                {slideIndex > 0 ? (
                  <a
                    className="button secondary welcome-back"
                    href={`#welcome-${slideIndex}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go(slideIndex - 1);
                    }}
                  >
                    {copy.back}
                  </a>
                ) : null}
                {last ? (
                  <a className="button welcome-start" href="#main" data-intro-dismiss="">
                    {copy.start}
                  </a>
                ) : (
                  <a
                    className="button welcome-next"
                    href={`#welcome-${number + 1}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go(slideIndex + 1);
                    }}
                  >
                    {copy.next}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </section>
      <div className="page-body" hidden={ready && open ? true : undefined}>
        {children}
      </div>
    </>
  );
}
