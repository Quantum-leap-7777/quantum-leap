import { isLocale, type Locale } from "../i18n/locales";
import type { Playback } from "./readAloud";

/**
 * Recorded reading clips. The manifest is fetched only after the visitor
 * asks to listen. An empty manifest means every page uses the device voice.
 */

/** Published apps serve large media from Grok Build storage at this prefix. */
export const APP_ASSETS_URL = "/__cursor/assets";
export const AUDIO_BASE_URL = `${APP_ASSETS_URL}/audio`;
export const AUDIO_MANIFEST_URL = `${AUDIO_BASE_URL}/manifest.json`;

/** Stable keys for each public route. English and the other locales share the key. */
export const AUDIO_ROUTE_KEYS: Record<string, string> = {
  "/": "home",
  "/paths/": "paths",
  "/paths/do-it-myself/": "paths-do-it-myself",
  "/paths/walk-me-through/": "paths-walk-me-through",
  "/paths/keep-me-safe/": "paths-keep-me-safe",
  "/paths/bring-someone/": "paths-bring-someone",
  "/paths/organizations/": "paths-organizations",
  "/safety/": "safety",
  "/field-guide/": "field-guide",
  "/help/": "help",
  "/check-link/": "check-link",
  "/verify/": "verify",
  "/guardrails/": "guardrails",
  "/faq/": "faq",
  "/qa/": "qa",
  "/share/": "share",
  "/about/": "about",
  "/working-group/": "working-group",
  "/tobyworld/": "tobyworld",
  "/license/": "license",
};

export type AudioManifest = Record<string, string>;

export function manifestKey(locale: Locale, routeKey: string): string {
  return `${locale}/${routeKey}`;
}

/** Clip path for a known page. Built from the route map so playback does not wait on the manifest. */
export function clipUrlForPath(pathname: string): string | null {
  const page = audioPageFromPath(pathname);
  if (!page) return null;
  return `${AUDIO_BASE_URL}/${page.locale}/${page.routeKey}.mp3`;
}

/** Welcome slides are their own clips. The home clip is the page behind the intro. */
export function introClipUrl(locale: string, slide: number): string | null {
  if (!isLocale(locale) || !Number.isInteger(slide) || slide < 1 || slide > 5) return null;
  return `${AUDIO_BASE_URL}/${locale}/intro-${slide}.mp3`;
}

/** Home mini-guide steps are their own clips. The home clip does not include the tour. */
export function miniClipUrl(locale: string, step: number): string | null {
  if (!isLocale(locale) || !Number.isInteger(step) || step < 1 || step > 3) return null;
  return `${AUDIO_BASE_URL}/${locale}/mini-${step}.mp3`;
}

/** Turn a Next pathname into the locale and the route key used by the manifest. */
export function audioPageFromPath(pathname: string): { locale: Locale; routeKey: string } | null {
  const clean = pathname.split("?")[0]?.split("#")[0] ?? "/";
  const parts = clean.split("/").filter(Boolean);
  let locale: Locale = "en";
  let rest = parts;
  if (parts[0] && isLocale(parts[0]) && parts[0] !== "en") {
    locale = parts[0];
    rest = parts.slice(1);
  } else if (parts[0] === "en") {
    rest = parts.slice(1);
  }
  const route = rest.length === 0 ? "/" : `/${rest.join("/")}/`;
  const routeKey = AUDIO_ROUTE_KEYS[route];
  if (!routeKey) return null;
  return { locale, routeKey };
}

/** Keep only same-site clip paths. Anything else is ignored. */
export function parseAudioManifest(value: unknown): AudioManifest {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const manifest: AudioManifest = {};
  for (const [key, path] of Object.entries(value as Record<string, unknown>)) {
    if (typeof path !== "string") continue;
    if (!/^\/__cursor\/assets\/audio\/[a-z]{2}\/[a-z0-9-]+\.(mp3|ogg|opus|m4a)$/.test(path)) continue;
    manifest[key] = path;
  }
  return manifest;
}

export function clipForPage(
  manifest: AudioManifest,
  locale: Locale,
  routeKey: string,
): string | null {
  return manifest[manifestKey(locale, routeKey)] ?? null;
}

export type PlaybackChoice = { kind: "clip"; src: string } | { kind: "speech" };

/**
 * A clip plays only after the manifest has been read and it names this page.
 * A missing manifest, a missing clip, or an unknown page uses the device voice.
 */
export function playbackChoice(
  manifest: AudioManifest | null,
  pathname: string,
): PlaybackChoice {
  if (!manifest) return { kind: "speech" };
  const page = audioPageFromPath(pathname);
  if (!page) return { kind: "speech" };
  const src = clipForPage(manifest, page.locale, page.routeKey);
  return src ? { kind: "clip", src } : { kind: "speech" };
}

export async function fetchAudioManifest(
  fetcher: (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>,
): Promise<AudioManifest> {
  try {
    const response = await fetcher(AUDIO_MANIFEST_URL);
    if (!response.ok) return {};
    return parseAudioManifest(await response.json());
  } catch {
    return {};
  }
}

export type AudioLike = {
  src: string;
  preload: string;
  playbackRate: number;
  currentTime: number;
  play: () => Promise<void>;
  pause: () => void;
  load?: () => void;
  onended: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
};

/** Playing continues onto the next page. Paused or idle starts that page fresh. */
export function routeClipAction(phase: Playback): "restart" | "reset" {
  return phase === "playing" ? "restart" : "reset";
}

/**
 * Stop the clip that is loaded now.
 * Keep the element and its source. Clearing the source, or calling load()
 * with an empty source, makes iPhone Safari fire a late error on the next clip.
 */
export function haltClipAudio(audio: AudioLike): void {
  audio.onended = null;
  audio.onerror = null;
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    // Some browsers reject a seek before the clip has metadata.
  }
}

/** Point this same element at a clip and start it. startAt seeks a walk-through step. */
export function swapClipAudio(
  audio: AudioLike,
  src: string,
  rate: number,
  startAt = 0,
): Promise<void> {
  const current = audio.src || "";
  if (src && current !== src && !current.endsWith(src)) audio.src = src;
  audio.preload = "auto";
  audio.playbackRate = rate;
  try {
    audio.currentTime = startAt;
  } catch {
    // The seek is retried once metadata is ready.
  }
  return audio.play();
}

/**
 * Leave the previous page and, if it was playing, start the next page's clip
 * on the same element. A rejected play() stays idle. It does not call speech.
 */
export function applyRecordedRouteChange(options: {
  audio: AudioLike;
  phase: Playback;
  nextSrc: string | null;
  rate: number;
  onPhase: (phase: Playback) => void;
}): "restart" | "reset" {
  const action = routeClipAction(options.phase);
  haltClipAudio(options.audio);
  options.onPhase("idle");
  if (action !== "restart" || !options.nextSrc) return action;
  options.onPhase("playing");
  void swapClipAudio(options.audio, options.nextSrc, options.rate, 0).catch(() => {
    // Navigation is not a tap. Stay idle with the new clip ready, and do not speak.
    options.onPhase("idle");
  });
  return action;
}

/**
 * Point the element at the clip and start it in the same turn.
 * Call this from the tap handler before the handler yields, or iPhone Safari
 * treats the later play() as outside the user gesture.
 */
export function beginClipPlayback(audio: AudioLike, src: string, rate: number): Promise<void> {
  const current = audio.src || "";
  if (src && current !== src && !current.endsWith(src)) audio.src = src;
  audio.preload = "auto";
  audio.playbackRate = rate;
  return audio.play();
}

/** iPhone Safari rejects play() with this when the tap gesture has already expired. */
export function isAutoplayDenied(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "name" in error &&
      (error as { name?: unknown }).name === "NotAllowedError",
  );
}

export type ClipSession = {
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setRate: (rate: number) => void;
  phase: () => Playback;
};

/**
 * Plays one recorded clip. A load or play failure calls onError so the
 * page can fall back to the device voice.
 */
export function createClipSession(options: {
  audio: AudioLike;
  rate: number;
  onPhase: (phase: Playback) => void;
  onError: () => void;
}): ClipSession {
  let phase: Playback = "idle";
  let rate = options.rate;
  let failed = false;

  function setPhase(next: Playback) {
    phase = next;
    options.onPhase(next);
  }

  function fail() {
    if (failed || phase === "idle") return;
    // An empty source is a stop, not a missing clip.
    if (!options.audio.src) return;
    failed = true;
    setPhase("idle");
    options.onError();
  }

  options.audio.onended = () => {
    if (phase === "idle") return;
    options.audio.currentTime = 0;
    setPhase("idle");
  };
  options.audio.onerror = () => {
    fail();
  };

  function start() {
    options.audio.playbackRate = rate;
    setPhase("playing");
    void beginClipPlayback(options.audio, options.audio.src, rate)
      .then(() => {
        if (phase === "playing") options.audio.playbackRate = rate;
      })
      .catch((error: unknown) => {
        // A denied autoplay is not a missing file. Falling back would hide
        // the iPhone gesture bug behind the device voice.
        if (isAutoplayDenied(error)) {
          if (phase !== "idle") setPhase("idle");
          return;
        }
        fail();
      });
  }

  return {
    phase: () => phase,
    play() {
      if (phase === "playing") return;
      start();
    },
    pause() {
      if (phase !== "playing") return;
      options.audio.pause();
      setPhase("paused");
    },
    resume() {
      if (phase !== "paused") return;
      start();
    },
    stop() {
      options.audio.onended = null;
      options.audio.onerror = null;
      options.audio.pause();
      try {
        options.audio.currentTime = 0;
      } catch {
        // The element may not have metadata yet.
      }
      if (phase !== "idle") setPhase("idle");
    },
    setRate(next: number) {
      rate = next;
      options.audio.playbackRate = next;
    },
  };
}
