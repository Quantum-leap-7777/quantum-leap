"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMessages } from "@/i18n/MessagesProvider";
import { readAloudUi } from "@/lib/readAloudCopy";
import {
  clipUrlForPath,
  createClipSession,
  type ClipSession,
} from "@/lib/readAloudAudio";
import {
  DEFAULT_SPEED,
  SPEECH_RATE_KEY,
  SITE_VOICE_ID,
  SPEECH_VOICE_KEY,
  SPEEDS,
  VOICE_LANG,
  bannerPlan,
  chooseVoice,
  chunkWindow,
  collectPageReading,
  createReadSession,
  isIosDevice,
  matchLockedVoice,
  nextSpeechSpeed,
  paneVisibilityKey,
  parseSpeechSpeed,
  piecesFromSegments,
  playLabelKey,
  readerControlState,
  readingFollowAction,
  scrollBehavior,
  sequencePlace,
  shouldKeepLockedVoice,
  shouldOfferVoiceDownload,
  spokenSentence,
  usesSiteVoice,
  voiceStorageId,
  voiceSwitchPlan,
  voicesForLocale,
  withBannerSpeech,
  type FollowAction,
  type Playback,
  type ReadNode,
  type ReadSession,
  type SpeechSpeed,
  type UtteranceLike,
  type VoiceLike,
  type VoiceSupport,
} from "@/lib/readAloud";

/**
 * Reads the page with the recorded clip for this route, and otherwise with
 * the device voice. The clip URL is chosen on the tap, and the audio file
 * loads only then. Loaded as its own chunk.
 * A slide or a route change cancels the previous speech. If reading was
 * playing, the new view starts. If it was paused or stopped, it stays quiet.
 */
export default function ReadAloud() {
  const { locale, messages } = useMessages();
  const copy = messages.read;
  const ui = readAloudUi(locale);
  const pathname = usePathname();
  const noteId = useId();
  const [voice, setVoice] = useState<VoiceSupport>("pending");
  const [asked, setAsked] = useState(false);
  const [phase, setPhase] = useState<Playback>("idle");
  const [speed, setSpeed] = useState<SpeechSpeed>(DEFAULT_SPEED);
  const [status, setStatus] = useState("");
  const [catalog, setCatalog] = useState<VoiceLike[]>([]);
  const [storedVoice, setStoredVoice] = useState<string | null>(null);
  const [apple, setApple] = useState(false);
  const sessionRef = useRef<ReadSession | null>(null);
  const clipRef = useRef<ClipSession | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  /** True after the banner has been spoken in this listening session. Play from idle clears it. */
  const bannerHeardRef = useRef(false);
  const voiceRef = useRef<VoiceLike | null>(null);
  const phaseRef = useRef<Playback>("idle");
  const followRoute = useRef<FollowAction>("keep");
  const startRef = useRef<() => boolean>(() => false);
  const copyRef = useRef(copy);
  const localeRef = useRef(locale);
  const speedRef = useRef(speed);
  const storedRef = useRef<string | null>(null);
  copyRef.current = copy;
  localeRef.current = locale;
  speedRef.current = speed;
  storedRef.current = storedVoice;

  useEffect(() => {
    setSpeed(parseSpeechSpeed(readStored(SPEECH_RATE_KEY)));
    const saved = readStored(SPEECH_VOICE_KEY);
    storedRef.current = saved;
    setStoredVoice(saved);
    setApple(
      isIosDevice({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        maxTouchPoints: navigator.maxTouchPoints,
      }),
    );
  }, []);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || typeof synth.speak !== "function") {
      setVoice("missing");
      return;
    }
    setVoice("pending");
    let settled = false;
    const apply = () => {
      const list = synth.getVoices();
      if (list.length === 0) return;
      setCatalog(list);
      if (shouldKeepLockedVoice(sessionRef.current?.phase() ?? "idle")) return;
      const match = chooseVoice(list, locale, storedRef.current);
      settled = true;
      voiceRef.current = match;
      setVoice(match ? "ready" : "none");
    };
    apply();
    synth.addEventListener("voiceschanged", apply);
    const giveUp = window.setTimeout(() => {
      if (!settled && !voiceRef.current) voiceRef.current = null;
    }, 1200);
    return () => {
      synth.removeEventListener("voiceschanged", apply);
      window.clearTimeout(giveUp);
    };
  }, [locale]);

  useEffect(() => {
    const stopQuiet = () => {
      followRoute.current = "keep";
      stopClip();
      sessionRef.current?.stop();
      phaseRef.current = "idle";
    };
    const onHide = () => {
      if (document.hidden) stopQuiet();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stopQuiet);

    const pending = followRoute.current;
    followRoute.current = "keep";
    let frame = 0;
    if (pending === "restart") {
      const started = startRef.current();
      if (!started) {
        frame = window.requestAnimationFrame(() => {
          if (phaseRef.current === "idle") startRef.current();
        });
      }
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stopQuiet);
      followRoute.current = readingFollowAction(phaseRef.current, true);
      stopClip();
      sessionRef.current?.stop();
      phaseRef.current = "idle";
    };
  }, [pathname, locale]);

  useEffect(() => {
    const root = document.getElementById("main") ?? document.body;
    let key = paneVisibilityKey(paneSnapshot());
    const onMutate = () => {
      const next = paneVisibilityKey(paneSnapshot());
      if (next === key) return;
      const action = readingFollowAction(phaseRef.current, true);
      key = next;
      if (action === "keep") return;
      stopClip();
      sessionRef.current?.stop();
      phaseRef.current = "idle";
      if (action === "restart") startRef.current();
    };
    const observer = new MutationObserver(onMutate);
    observer.observe(root, {
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-hidden"],
    });
    return () => observer.disconnect();
  }, [pathname, locale]);

  useEffect(() => {
    const onRole = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.name !== "field-role") return;
      const action = readingFollowAction(phaseRef.current, true);
      if (action === "keep") return;
      stopClip();
      sessionRef.current?.stop();
      phaseRef.current = "idle";
      if (action === "restart") startRef.current();
    };
    document.addEventListener("change", onRole);
    return () => document.removeEventListener("change", onRole);
  }, [pathname, locale]);

  const controls = readerControlState({ phase, voice, asked });
  const ranked = voicesForLocale(catalog, locale);
  const deviceIds = ranked.map(voiceStorageId);
  const pageClip = clipUrlForPath(pathname);
  const siteSelected = Boolean(pageClip) && usesSiteVoice(storedVoice, deviceIds);
  const selected = chooseVoice(
    ranked,
    locale,
    siteSelected ? null : storedVoice,
  );
  const showPicker = Boolean(pageClip) || ranked.length > 0;
  const showTip = apple && shouldOfferVoiceDownload(catalog, locale);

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
    phaseRef.current = next;
    setPhase(next);
    const words = copyRef.current;
    setStatus(next === "playing" ? words.reading : next === "paused" ? words.paused : words.stopped);
  }

  function startReading(): boolean {
    const synth = window.speechSynthesis;
    if (!synth) {
      phaseRef.current = "idle";
      setPhase("idle");
      return false;
    }
    const list = typeof synth.getVoices === "function" ? synth.getVoices() : [];
    const chosen =
      (list.length > 0 ? chooseVoice(list, localeRef.current, storedRef.current) : null) ??
      voiceRef.current;
    if (!chosen) {
      voiceRef.current = null;
      setAsked(true);
      setVoice(list.length === 0 ? "pending" : "none");
      phaseRef.current = "idle";
      setPhase("idle");
      return false;
    }
    voiceRef.current = chosen;
    if (list.length > 0) setCatalog(list);
    setVoice("ready");
    const localeNow = localeRef.current;
    const words = copyRef.current;
    const limits = chunkWindow(localeNow);
    const place = sequencePlace(readingSequence());
    const plan = bannerPlan(!bannerHeardRef.current, place.isLast);
    const page = collectPageReading(
      plan.opening ? document.querySelector(".safety-banner") : null,
      document.getElementById("main"),
      {
        addressPhrase: words.address,
        curiousLead: words.curiousLead,
        locale: localeNow,
        skipNode: cssHidden,
      },
    );
    const reminder = spokenSentence(readAloudUi(localeNow).reminder, localeNow);
    const segments = withBannerSpeech(page, plan, null, {
      text: reminder,
      node: { nodeType: 3, nodeName: "#text", nodeValue: reminder },
    });
    const pieces = piecesFromSegments(segments, limits.max, limits.min);
    if (pieces.length === 0) {
      phaseRef.current = "idle";
      setPhase("idle");
      return false;
    }
    const session = createReadSession({
      synth: browserSynth(synth),
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 1,
        pitch: 1,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces,
      voice: chosen,
      lang: chosen.lang || VOICE_LANG[localeNow],
      rate: SPEEDS[speedRef.current],
      onSegment: (index) => highlight(index < 0 ? null : (segments[index]?.node ?? null)),
      onPhase: rememberStatus,
    });
    sessionRef.current = session;
    try {
      session.play();
    } catch {
      session.stop();
      phaseRef.current = "idle";
      setPhase("idle");
      return false;
    }
    const started = session.phase() === "playing";
    if (started) bannerHeardRef.current = true;
    return started;
  }

  function stopClip() {
    const clip = clipRef.current;
    clipRef.current = null;
    const audio = audioRef.current;
    audioRef.current = null;
    if (audio) {
      // Clearing src can fire an error. That must not fall back to the device
      // voice after the visitor already chose a different reading.
      audio.onerror = null;
      audio.onended = null;
      audio.pause();
    }
    clip?.stop();
    if (audio) audio.removeAttribute("src");
  }

  function startClip(src: string): boolean {
    const previous = clipRef.current;
    clipRef.current = null;
    previous?.stop();
    sessionRef.current?.stop();
    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    // Set the source and start playback before returning to the click handler.
    // iPhone Safari drops the user gesture once the tap handler yields.
    if (audio.getAttribute("src") !== src) audio.src = src;
    audio.preload = "auto";
    audio.playbackRate = SPEEDS[speedRef.current];
    const session = createClipSession({
      audio,
      rate: SPEEDS[speedRef.current],
      onPhase: rememberStatus,
      onError: () => {
        stopClip();
        if (!startReading()) {
          setAsked(true);
          rememberStatus("idle");
        }
      },
    });
    clipRef.current = session;
    session.play();
    return true;
  }

  function startListening(): boolean {
    const src = clipUrlForPath(pathnameRef.current);
    const synth = window.speechSynthesis;
    const list = synth && typeof synth.getVoices === "function" ? synth.getVoices() : [];
    const deviceIds = voicesForLocale(list, localeRef.current).map(voiceStorageId);
    if (src && clipFitsCurrentView() && usesSiteVoice(storedRef.current, deviceIds)) return startClip(src);
    const started = startReading();
    if (started) return true;
    window.requestAnimationFrame(() => {
      if (phaseRef.current === "idle") startReading();
    });
    return false;
  }

  startRef.current = () => startListening();

  if (controls.hidden) return null;

  const labelKey = playLabelKey(phase);
  const label = copy[labelKey];

  function onPlay() {
    if (controls.playDisabled) return;
    if (phase === "playing") {
      if (clipRef.current) clipRef.current.pause();
      else sessionRef.current?.pause();
      return;
    }
    if (phase === "paused") {
      if (clipRef.current) clipRef.current.resume();
      else sessionRef.current?.resume();
      return;
    }
    bannerHeardRef.current = false;
    startListening();
  }

  function onStop() {
    if (controls.stopDisabled) return;
    if (clipRef.current) stopClip();
    sessionRef.current?.stop();
    rememberStatus("idle");
  }

  function onSpeed(next: SpeechSpeed) {
    setSpeed(next);
    writeStored(SPEECH_RATE_KEY, next);
    clipRef.current?.setRate(SPEEDS[next]);
    sessionRef.current?.setRate(SPEEDS[next]);
  }

  function onVoice(nextId: string) {
    storedRef.current = nextId;
    setStoredVoice(nextId);
    writeStored(SPEECH_VOICE_KEY, nextId);
    const synth = window.speechSynthesis;
    const list = synth && typeof synth.getVoices === "function" ? synth.getVoices() : catalog;
    const nextSite = nextId === SITE_VOICE_ID;
    if (!nextSite) {
      const next = chooseVoice(list, locale, nextId);
      if (next) voiceRef.current = next;
    }
    const mode = clipRef.current ? "clip" : sessionRef.current ? "speech" : "idle";
    const plan = voiceSwitchPlan({ nextSite, phase: phaseRef.current, mode });
    if (plan === "save") return;
    if (plan === "set-speech-voice") {
      const next = chooseVoice(list, locale, nextId);
      if (next) sessionRef.current?.setVoice(next);
      return;
    }
    if (plan === "restart-speech") {
      const next = chooseVoice(list, locale, nextId);
      if (next) sessionRef.current?.setVoice(next);
      return;
    }
    if (plan === "idle") {
      if (clipRef.current) stopClip();
      sessionRef.current?.stop();
      rememberStatus("idle");
      return;
    }
    if (plan === "start-speech") {
      stopClip();
      bannerHeardRef.current = false;
      startReading();
      return;
    }
    if (plan === "start-clip") {
      sessionRef.current?.stop();
      sessionRef.current = null;
      bannerHeardRef.current = false;
      const src = clipUrlForPath(pathnameRef.current);
      if (src && clipFitsCurrentView()) startClip(src);
      else startReading();
    }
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
      {showPicker ? (
        <select
          className="read-aloud-voice"
          aria-label={ui.voice}
          value={siteSelected ? SITE_VOICE_ID : selected ? voiceStorageId(selected) : SITE_VOICE_ID}
          onChange={(event) => onVoice(event.target.value)}
        >
          {pageClip ? <option value={SITE_VOICE_ID}>{ui.siteVoice}</option> : null}
          {ranked.map((item) => {
            const id = voiceStorageId(item);
            return (
              <option key={id} value={id}>
                {item.name?.trim() || item.lang}
              </option>
            );
          })}
        </select>
      ) : null}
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
      {showTip ? <p className="read-aloud-tip">{ui.tip}</p> : null}
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {status}
      </p>
    </div>
  );
}

function browserSynth(synth: SpeechSynthesis) {
  return {
    speak(item: UtteranceLike) {
      const utterance = new SpeechSynthesisUtterance(item.text);
      const locked = item.voice;
      const live = typeof synth.getVoices === "function" ? synth.getVoices() : [];
      const voice = locked ? matchLockedVoice(locked, live) : null;
      utterance.lang = voice?.lang || item.lang;
      utterance.rate = item.rate;
      utterance.pitch = item.pitch ?? 1;
      utterance.volume = 1;
      try {
        utterance.voice = (voice as SpeechSynthesisVoice | null) ?? null;
      } catch {
        // Some browsers only accept a voice object from their own list.
        // The utterance language still keeps us off a different language.
      }
      utterance.onend = () => item.onend?.();
      utterance.onerror = (event) => item.onerror?.({ error: event.error });
      synth.speak(utterance);
    },
    cancel: () => synth.cancel(),
    resume: () => {
      try {
        synth.resume();
      } catch {
        // The flag clear is a workaround. Reading still starts from speak().
      }
    },
  };
}

function readingSequence(): {
  introOpen: boolean;
  slides: { hidden: boolean }[];
  steps: { hidden: boolean }[];
} {
  const intro = document.querySelector(".welcome-intro");
  const introOpen = Boolean(
    intro && !intro.hasAttribute("hidden") && intro.getAttribute("aria-hidden") !== "true",
  );
  const flags = (selector: string) =>
    [...document.querySelectorAll(selector)].map((node) => ({
      hidden: node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true",
    }));
  return {
    introOpen,
    slides: flags(".welcome-slide"),
    steps: flags(".walk-step"),
  };
}

function paneSnapshot(): { id: string; hidden: boolean }[] {
  const nodes = document.querySelectorAll(".welcome-slide, .walk-step, .welcome-intro, .page-body");
  return [...nodes].map((node) => ({
    id: node.id || node.getAttribute("class")?.split(/\s+/)[0] || "pane",
    hidden: node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true",
  }));
}

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The page still reads if storage is blocked. The choice lasts for this visit.
  }
}

function isElement(node: ReadNode): node is ReadNode & HTMLElement {
  return node.nodeType === 1 && "classList" in node;
}

/** A narrowed field-guide role changes the visible text, so that view stays on the device voice. */
function clipFitsCurrentView(): boolean {
  const role = document.querySelector('input[name="field-role"]:checked');
  if (role instanceof HTMLInputElement && role.id !== "field-role-all") return false;
  return true;
}

function cssHidden(node: ReadNode): boolean {
  if (!isElement(node) || typeof window.getComputedStyle !== "function") return false;
  const style = window.getComputedStyle(node);
  return style.display === "none" || style.visibility === "hidden";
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
