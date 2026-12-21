import { isLocale, type Locale } from "../i18n/locales";
import type { Playback } from "./readAloud";

/**
 * Recorded reading clips. The manifest is fetched only after the visitor
 * asks to listen. An empty manifest means every page uses the device voice.
 */

export const AUDIO_MANIFEST_URL = "/audio/manifest.json";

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
  "/faq/": "faq",
  "/qa/": "qa",
  "/about/": "about",
  "/working-group/": "working-group",
  "/license/": "license",
};

export type AudioManifest = Record<string, string>;

export function manifestKey(locale: Locale, routeKey: string): string {
  return `${locale}/${routeKey}`;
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
    if (!/^\/audio\/[a-z]{2}\/[a-z0-9-]+\.(mp3|ogg|opus|m4a)$/.test(path)) continue;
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
  playbackRate: number;
  currentTime: number;
  play: () => Promise<void>;
  pause: () => void;
  onended: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
};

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
    void options.audio
      .play()
      .then(() => {
        if (phase === "playing") options.audio.playbackRate = rate;
      })
      .catch(() => {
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
      options.audio.pause();
      options.audio.currentTime = 0;
      if (phase !== "idle") setPhase("idle");
    },
    setRate(next: number) {
      rate = next;
      options.audio.playbackRate = next;
    },
  };
}
