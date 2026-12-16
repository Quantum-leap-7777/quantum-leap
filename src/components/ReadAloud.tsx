"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMessages } from "@/i18n/MessagesProvider";
import {
  SPEECH_RATE_KEY,
  SPEEDS,
  VOICE_LANG,
  collectPageReading,
  createReadSession,
  maxChunkChars,
  nextSpeechSpeed,
  parseSpeechSpeed,
  pickVoice,
  piecesFromSegments,
  playLabelKey,
  readerControlState,
  scrollBehavior,
  type Playback,
  type ReadNode,
  type ReadSession,
  type SpeechSpeed,
  type UtteranceLike,
  type VoiceLike,
  type VoiceSupport,
} from "@/lib/readAloud";

/**
 * Reads the safety promise and the main content with the device voice.
 * Loaded as its own chunk. Hidden when speechSynthesis is missing.
 */
export default function ReadAloud() {
  const { locale, messages } = useMessages();
  const copy = messages.read;
  const pathname = usePathname();
  const noteId = useId();
  const [voice, setVoice] = useState<VoiceSupport>("pending");
  const [asked, setAsked] = useState(false);
  const [phase, setPhase] = useState<Playback>("idle");
  const [speed, setSpeed] = useState<SpeechSpeed>(DEFAULT_SPEED_SAFE);
  const [status, setStatus] = useState("");
  const sessionRef = useRef<ReadSession | null>(null);
  const voiceRef = useRef<VoiceLike | null>(null);
  const copyRef = useRef(copy);
  copyRef.current = copy;

  useEffect(() => {
    setSpeed(parseSpeechSpeed(readStoredSpeed()));
  }, []);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || typeof synth.speak !== "function") {
      setVoice("missing");
      return;
    }
    voiceRef.current = null;
    setVoice("pending");
    let settled = false;
    const apply = () => {
      const match = pickVoice(synth.getVoices(), locale);
      if (synth.getVoices().length === 0) return;
      settled = true;
      voiceRef.current = match;
      setVoice(match ? "ready" : "none");
    };
    apply();
    synth.addEventListener("voiceschanged", apply);
    const giveUp = window.setTimeout(() => {
      if (!settled) voiceRef.current = null;
    }, 1200);
    return () => {
      synth.removeEventListener("voiceschanged", apply);
      window.clearTimeout(giveUp);
    };
  }, [locale]);

  useEffect(() => {
    const stop = () => sessionRef.current?.stop();
    const onHide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [pathname, locale]);

  const controls = readerControlState({ phase, voice, asked });
  if (controls.hidden) return null;

  const labelKey = playLabelKey(phase);
  const label = copy[labelKey];

  function highlight(node: ReadNode | null) {
    document.querySelectorAll(".is-being-read").forEach((el) => {
      el.classList.remove("is-being-read");
    });
    if (!node || !isElement(node)) return;
    node.classList.add("is-being-read");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: scrollBehavior(reduce),
    });
  }

  function rememberStatus(next: Playback) {
    setPhase(next);
    const words = copyRef.current;
    setStatus(next === "playing" ? words.reading : next === "paused" ? words.paused : words.stopped);
  }

  function onPlay() {
    if (controls.playDisabled) return;
    if (phase === "playing") {
      sessionRef.current?.pause();
      return;
    }
    if (phase === "paused") {
      sessionRef.current?.resume();
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth) return;
    let chosen = voiceRef.current ?? pickVoice(synth.getVoices(), locale);
    if (!chosen) {
      voiceRef.current = null;
      setAsked(true);
      setVoice("none");
      return;
    }
    voiceRef.current = chosen;
    if (voice !== "ready") setVoice("ready");
    const segments = collectPageReading(
      document.querySelector(".safety-banner"),
      document.getElementById("main"),
      { addressPhrase: copy.address, curiousLead: copy.curiousLead },
    );
    const session = createReadSession({
      synth: browserSynth(synth),
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 1,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces: piecesFromSegments(segments, maxChunkChars(locale)),
      voice: chosen,
      lang: VOICE_LANG[locale],
      rate: SPEEDS[speed],
      onSegment: (index) => highlight(index < 0 ? null : (segments[index]?.node ?? null)),
      onPhase: rememberStatus,
    });
    sessionRef.current = session;
    session.play();
  }

  function onStop() {
    if (controls.stopDisabled) return;
    sessionRef.current?.stop();
  }

  function onSpeed(next: SpeechSpeed) {
    setSpeed(next);
    try {
      localStorage.setItem(SPEECH_RATE_KEY, next);
    } catch {
      // The page still reads if storage is blocked. The choice lasts for this visit.
    }
    sessionRef.current?.setRate(SPEEDS[next]);
  }

  return (
    <div className="read-aloud" data-read="skip" role="region" aria-label={copy.region}>
      <button
        type="button"
        className="read-aloud-play"
        aria-pressed={controls.playPressed}
        aria-disabled={controls.playDisabled}
        aria-describedby={controls.showNoVoice ? noteId : undefined}
        onClick={onPlay}
      >
        {phase === "playing" ? <PauseIcon /> : <SpeakerIcon />}
        <span>{label}</span>
      </button>
      {controls.showExtras ? (
        <>
          <button type="button" className="read-aloud-stop" onClick={onStop}>
            <StopIcon />
            <span>{copy.stop}</span>
          </button>
          <button
            type="button"
            className="read-aloud-speed"
            aria-label={copy.speed}
            onClick={() => onSpeed(nextSpeechSpeed(speed))}
          >
            {copy[speed]}
          </button>
        </>
      ) : null}
      {controls.showNoVoice ? (
        <p id={noteId} className="read-aloud-note">
          {copy.noVoice} {copy.noVoiceHint}
        </p>
      ) : null}
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {status}
      </p>
    </div>
  );
}

const DEFAULT_SPEED_SAFE: SpeechSpeed = "slower";

function browserSynth(synth: SpeechSynthesis) {
  return {
    speak(item: UtteranceLike) {
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = item.lang;
      utterance.rate = item.rate;
      try {
        utterance.voice = (item.voice as SpeechSynthesisVoice | null) ?? null;
      } catch {
        // Some browsers only accept a voice object from their own list.
        // The utterance language still keeps us off a different language.
      }
      utterance.onend = () => item.onend?.();
      utterance.onerror = (event) => item.onerror?.({ error: event.error });
      synth.speak(utterance);
    },
    cancel: () => synth.cancel(),
    pause: () => synth.pause(),
    resume: () => synth.resume(),
  };
}

function readStoredSpeed(): string | null {
  try {
    return localStorage.getItem(SPEECH_RATE_KEY);
  } catch {
    return null;
  }
}

function isElement(node: ReadNode): node is ReadNode & HTMLElement {
  return node.nodeType === 1 && "classList" in node;
}

function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10v4h3l4 4V6L7 10H4z" />
      <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
      <path d="M18.5 7a7 7 0 0 1 0 10" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 6v12" />
      <path d="M15 6v12" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <rect x="7" y="7" width="10" height="10" rx="2" />
    </svg>
  );
}
