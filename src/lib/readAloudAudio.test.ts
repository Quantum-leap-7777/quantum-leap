import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { WALK_CUES, walkCueStart } from "./walkCues";
import { ROUTES } from "./site";
import {
  AUDIO_MANIFEST_URL,
  AUDIO_ROUTE_KEYS,
  audioPageFromPath,
  beginClipPlayback,
  clipForPage,
  applyRecordedRouteChange,
  clipUrlForPath,
  createClipSession,
  haltClipAudio,
  introClipUrl,
  miniClipUrl,
  routeClipAction,
  swapClipAudio,
  fetchAudioManifest,
  isAutoplayDenied,
  manifestKey,
  parseAudioManifest,
  playbackChoice,
  type AudioLike,
} from "./readAloudAudio";

const AUDIO_DIR = fileURLToPath(
  new URL("../../public/__cursor/assets/audio", import.meta.url),
);
const AUDIO_MANIFEST_FILE = fileURLToPath(
  new URL("../../public/__cursor/assets/audio/manifest.json", import.meta.url),
);

/**
 * Gitignored clip binaries are absent on a fresh git checkout.
 * When the shipped audio folder is present, keep the full file check,
 * including a missing manifest.json.
 */
function shippedAudioPresent(): boolean {
  return existsSync(AUDIO_DIR);
}

describe("recorded read-aloud clips", () => {
  it("maps every public route, including the newer pages, in every locale", () => {
    expect(Object.keys(AUDIO_ROUTE_KEYS).sort()).toEqual([...ROUTES].sort());
    expect(audioPageFromPath("/")).toEqual({ locale: "en", routeKey: "home" });
    expect(audioPageFromPath("/field-guide/")).toEqual({ locale: "en", routeKey: "field-guide" });
    expect(audioPageFromPath("/check-link/")).toEqual({ locale: "en", routeKey: "check-link" });
    expect(audioPageFromPath("/verify/")).toEqual({ locale: "en", routeKey: "verify" });
    expect(audioPageFromPath("/working-group/")).toEqual({ locale: "en", routeKey: "working-group" });
    expect(audioPageFromPath("/tobyworld/")).toEqual({ locale: "en", routeKey: "tobyworld" });
    expect(audioPageFromPath("/share/")).toEqual({ locale: "en", routeKey: "share" });
    expect(clipUrlForPath("/share/")).toBe("/__cursor/assets/audio/en/share.mp3");
    for (const locale of LOCALES) {
      if (locale === "en") continue;
      expect(audioPageFromPath(`/${locale}/field-guide/`)).toEqual({
        locale,
        routeKey: "field-guide",
      });
      expect(audioPageFromPath(`/${locale}/verify/`)).toEqual({ locale, routeKey: "verify" });
    }
    expect(audioPageFromPath("/not-a-page/")).toBeNull();
    expect(clipUrlForPath("/")).toBe("/__cursor/assets/audio/en/home.mp3");
    expect(clipUrlForPath("/paths/walk-me-through/")).toBe("/__cursor/assets/audio/en/paths-walk-me-through.mp3");
    for (const locale of LOCALES) {
      expect(clipUrlForPath(locale === "en" ? "/paths/walk-me-through/" : `/${locale}/paths/walk-me-through/`)).toBe(
        `/__cursor/assets/audio/${locale}/paths-walk-me-through.mp3`,
      );
    }
    expect(clipUrlForPath("/not-a-page/")).toBeNull();
    expect(introClipUrl("en", 2)).toBe("/__cursor/assets/audio/en/intro-2.mp3");
    expect(introClipUrl("ar", 5)).toBe("/__cursor/assets/audio/ar/intro-5.mp3");
    expect(introClipUrl("en", 0)).toBeNull();
    expect(miniClipUrl("es", 3)).toBe("/__cursor/assets/audio/es/mini-3.mp3");
    expect(miniClipUrl("en", 4)).toBeNull();
    for (const locale of LOCALES) {
      expect(walkCueStart(locale, 1)).toBe(0);
      const cues = WALK_CUES[locale];
      expect(cues).toHaveLength(7);
      expect(cues?.[0]).toBe(0);
      for (let step = 2; step <= 7; step += 1) {
        const at = walkCueStart(locale, step);
        expect(at).toBeGreaterThan(walkCueStart(locale, step - 1) ?? 0);
      }
      if (!shippedAudioPresent()) continue;
      for (let slide = 1; slide <= 5; slide += 1) {
        const file = readFileSync(new URL(`../../public${introClipUrl(locale, slide)}`, import.meta.url));
        expect(file.byteLength).toBeGreaterThan(1000);
      }
      for (let step = 1; step <= 3; step += 1) {
        const file = readFileSync(new URL(`../../public${miniClipUrl(locale, step)}`, import.meta.url));
        expect(file.byteLength).toBeGreaterThan(1000);
      }
    }
  });

  it("lists a clip for every page in every locale and ignores a path that is not a local clip", () => {
    if (shippedAudioPresent()) {
      const shipped = JSON.parse(readFileSync(AUDIO_MANIFEST_FILE, "utf8"));
      const parsed = parseAudioManifest(shipped);
      expect(parsed).toEqual(shipped);
      for (const locale of LOCALES) {
        for (const routeKey of Object.values(AUDIO_ROUTE_KEYS)) {
          const src = `/__cursor/assets/audio/${locale}/${routeKey}.mp3`;
          expect(parsed[`${locale}/${routeKey}`]).toBe(src);
          const file = readFileSync(new URL(`../../public${src}`, import.meta.url));
          expect(file.byteLength).toBeGreaterThan(1000);
        }
      }
      expect(Object.keys(parsed)).toHaveLength(LOCALES.length * Object.keys(AUDIO_ROUTE_KEYS).length);
    }
    expect(
      parseAudioManifest({
        "en/home": "/__cursor/assets/audio/en/home.mp3",
        "es/verify": "https://example.com/verify.mp3",
        "en/faq": "/__cursor/assets/audio/en/faq.exe",
      }),
    ).toEqual({ "en/home": "/__cursor/assets/audio/en/home.mp3" });
    expect(clipForPage({}, "en", "home")).toBeNull();
    expect(clipForPage({ "en/home": "/__cursor/assets/audio/en/home.mp3" }, "en", "home")).toBe("/__cursor/assets/audio/en/home.mp3");
    expect(manifestKey("ar", "field-guide")).toBe("ar/field-guide");
  });

  it("uses the device voice until a clip is listed for this locale and page", () => {
    expect(playbackChoice(null, "/")).toEqual({ kind: "speech" });
    expect(playbackChoice({}, "/field-guide/")).toEqual({ kind: "speech" });
    expect(playbackChoice({ "en/home": "/__cursor/assets/audio/en/home.mp3" }, "/verify/")).toEqual({
      kind: "speech",
    });
    expect(playbackChoice({ "en/home": "/__cursor/assets/audio/en/home.mp3" }, "/")).toEqual({
      kind: "clip",
      src: "/__cursor/assets/audio/en/home.mp3",
    });
    expect(
      playbackChoice({ "ar/field-guide": "/__cursor/assets/audio/ar/field-guide.mp3" }, "/ar/field-guide/"),
    ).toEqual({ kind: "clip", src: "/__cursor/assets/audio/ar/field-guide.mp3" });
    expect(playbackChoice({ "es/verify": "/__cursor/assets/audio/es/verify.opus" }, "/es/verify/")).toEqual({
      kind: "clip",
      src: "/__cursor/assets/audio/es/verify.opus",
    });
  });

  it("fetches the manifest only when asked, and treats a failed fetch as no clip", async () => {
    const calls: string[] = [];
    const manifest = await fetchAudioManifest(async (url) => {
      calls.push(url);
      return {
        ok: true,
        json: async () => ({ "en/home": "/__cursor/assets/audio/en/home.mp3" }),
      };
    });
    expect(calls).toEqual([AUDIO_MANIFEST_URL]);
    expect(manifest).toEqual({ "en/home": "/__cursor/assets/audio/en/home.mp3" });
    expect(await fetchAudioManifest(async () => ({ ok: false, json: async () => ({}) }))).toEqual({});
    expect(
      await fetchAudioManifest(async () => {
        throw new Error("offline");
      }),
    ).toEqual({});
  });

  it("plays, pauses, resumes, changes speed, and stops a clip", async () => {
    const audio = fakeAudio();
    const phases: string[] = [];
    const session = createClipSession({
      audio,
      rate: 0.95,
      onPhase: (phase) => phases.push(phase),
      onError: () => phases.push("error"),
    });
    session.play();
    await Promise.resolve();
    expect(audio.played).toBe(1);
    expect(audio.playbackRate).toBe(0.95);
    expect(session.phase()).toBe("playing");
    session.pause();
    expect(audio.paused).toBe(true);
    expect(session.phase()).toBe("paused");
    session.resume();
    await Promise.resolve();
    expect(session.phase()).toBe("playing");
    session.setRate(1.1);
    expect(audio.playbackRate).toBe(1.1);
    session.stop();
    expect(audio.currentTime).toBe(0);
    expect(session.phase()).toBe("idle");
    expect(phases).toEqual(["playing", "paused", "playing", "idle"]);
  });

  it("starts the recorded clip in the same turn as the tap, before any fetch can finish", async () => {
    const audio = fakeAudio();
    let fetchFinished = false;
    const manifestFetch = Promise.resolve().then(() => {
      fetchFinished = true;
    });
    const started = beginClipPlayback(audio, "/__cursor/assets/audio/en/paths-walk-me-through.mp3", 0.95);
    expect(audio.played).toBe(1);
    expect(audio.src).toBe("/__cursor/assets/audio/en/paths-walk-me-through.mp3");
    expect(audio.preload).toBe("auto");
    expect(audio.playbackRate).toBe(0.95);
    expect(fetchFinished).toBe(false);
    await started;
    await manifestFetch;
    expect(fetchFinished).toBe(true);
  });

  it("does not treat an iPhone autoplay denial as a missing clip", async () => {
    const audio = fakeAudio();
    audio.deny = true;
    let fellBack = 0;
    const session = createClipSession({
      audio,
      rate: 1,
      onPhase: () => {},
      onError: () => {
        fellBack += 1;
      },
    });
    session.play();
    await Promise.resolve();
    await Promise.resolve();
    expect(fellBack).toBe(0);
    expect(session.phase()).toBe("idle");
    expect(isAutoplayDenied({ name: "NotAllowedError" })).toBe(true);
    expect(isAutoplayDenied({ name: "NotSupportedError" })).toBe(false);
  });

  it("falls back when the clip cannot play", async () => {
    const audio = fakeAudio();
    audio.src = "/__cursor/assets/audio/en/home.mp3";
    audio.fail = true;
    let fellBack = 0;
    const session = createClipSession({
      audio,
      rate: 1,
      onPhase: () => {},
      onError: () => {
        fellBack += 1;
      },
    });
    session.play();
    await Promise.resolve();
    await Promise.resolve();
    audio.onerror?.(new Event("error"));
    expect(fellBack).toBe(1);
    expect(session.phase()).toBe("idle");
  });

  it("playing on page 1 and opening page 2 starts page 2 on the same audio element", async () => {
    const audio = fakeAudio();
    const phases: string[] = [];
    audio.src = "/__cursor/assets/audio/en/home.mp3";
    await audio.play();
    audio.currentTime = 4;
    expect(routeClipAction("playing")).toBe("restart");
    const action = applyRecordedRouteChange({
      audio,
      phase: "playing",
      nextSrc: "/__cursor/assets/audio/en/help.mp3",
      rate: 0.95,
      onPhase: (phase) => phases.push(phase),
    });
    await Promise.resolve();
    expect(action).toBe("restart");
    expect(audio.paused).toBe(false);
    expect(audio.src).toBe("/__cursor/assets/audio/en/help.mp3");
    expect(audio.currentTime).toBe(0);
    expect(audio.playbackRate).toBe(0.95);
    expect(phases).toEqual(["idle", "playing"]);
    const reader = readFileSync(new URL("../components/ReadAloud.tsx", import.meta.url), "utf8");
    expect(reader).toContain("audioRef.current ?? new Audio()");
    expect(reader).toContain("startRef.current(false)");
    expect(reader).not.toContain("audioRef.current = null");
  });

  it("pausing on page 1 and opening page 2 makes Play start page 2 from the beginning", async () => {
    const audio = fakeAudio();
    const phases: string[] = [];
    audio.src = "/__cursor/assets/audio/en/home.mp3";
    await audio.play();
    audio.pause();
    audio.currentTime = 3;
    const action = applyRecordedRouteChange({
      audio,
      phase: "paused",
      nextSrc: "/__cursor/assets/audio/en/help.mp3",
      rate: 0.95,
      onPhase: (phase) => phases.push(phase),
    });
    expect(action).toBe("reset");
    expect(audio.paused).toBe(true);
    expect(audio.currentTime).toBe(0);
    expect(audio.src).toBe("/__cursor/assets/audio/en/home.mp3");
    expect(audio.onerror).toBeNull();
    expect(phases).toEqual(["idle"]);
    await swapClipAudio(audio, "/__cursor/assets/audio/en/help.mp3", 0.95, 0);
    expect(audio.src).toBe("/__cursor/assets/audio/en/help.mp3");
    expect(audio.src).not.toContain("home.mp3");
    expect(audio.currentTime).toBe(0);
    expect(audio.paused).toBe(false);
  });

  it("a blocked autoplay on navigation stays idle and Play then starts page 2", async () => {
    const audio = fakeAudio();
    const phases: string[] = [];
    let spoke = 0;
    audio.src = "/__cursor/assets/audio/en/home.mp3";
    await audio.play();
    audio.deny = true;
    applyRecordedRouteChange({
      audio,
      phase: "playing",
      nextSrc: "/__cursor/assets/audio/fr/faq.mp3",
      rate: 1,
      onPhase: (phase) => phases.push(phase),
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(spoke).toBe(0);
    expect(phases.at(-1)).toBe("idle");
    expect(audio.src).toBe("/__cursor/assets/audio/fr/faq.mp3");
    expect(audio.currentTime).toBe(0);
    audio.deny = false;
    await swapClipAudio(audio, "/__cursor/assets/audio/fr/faq.mp3", 1, 0);
    expect(audio.paused).toBe(false);
    expect(audio.src).toBe("/__cursor/assets/audio/fr/faq.mp3");
    haltClipAudio(audio);
    expect(audio.src).toBe("/__cursor/assets/audio/fr/faq.mp3");
    expect(audio.paused).toBe(true);
    expect(audio.currentTime).toBe(0);
    expect(audio.onerror).toBeNull();
  });

  it("keeps audio unloaded until the tap, and starts the clip without waiting on the manifest", () => {
    const reader = readFileSync(new URL("../components/ReadAloud.tsx", import.meta.url), "utf8");
    const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
    expect(chrome).toContain('dynamic(() => import("@/components/ReadAloud"))');
    expect(chrome).not.toContain("manifest.json");
    expect(reader).toContain("clipUrlForPath");
    expect(reader).toContain("startClip");
    expect(reader).toContain("startReading()");
    expect(reader).toContain("clipFitsCurrentView");
    expect(reader).toContain('audio.preload = "auto"');
    expect(reader).toContain("onError");
    expect(reader).not.toContain("fetchAudioManifest");
    expect(reader).not.toContain("await manifestWait");
    expect(reader).not.toContain("manifest.json");
    expect(reader).not.toContain("place.count > 1");
    expect(reader).not.toContain("new Audio();\n    audioRef.current = primed");
    const play = reader.slice(reader.indexOf("function onPlay"), reader.indexOf("function onStop"));
    expect(play).toContain("startListening()");
    expect(play).not.toContain("await");
    expect(play).not.toContain("fetch(");
    const start = reader.slice(reader.indexOf("function startClip"), reader.indexOf("function startListening"));
    expect(start).toContain("audio.src = src");
    expect(start).toContain('audio.preload = "auto"');
    expect(start).toContain("audio.playbackRate");
    expect(start).toContain("session.play()");
    expect(start).not.toContain("await");
    const effects = reader.slice(
      reader.indexOf("  useEffect(() => {"),
      reader.indexOf("  const controls = readerControlState"),
    );
    expect(effects).not.toContain("fetchAudioManifest");
    expect(effects).not.toContain("/__cursor/assets/audio/");
    expect(effects).not.toContain(".mp3");
  });
});

function fakeAudio(): AudioLike & { played: number; paused: boolean; fail: boolean; deny: boolean } {
  const audio = {
    src: "",
    preload: "none",
    playbackRate: 1,
    currentTime: 0,
    played: 0,
    paused: true,
    fail: false,
    deny: false,
    onended: null as ((event: Event) => void) | null,
    onerror: null as ((event: Event) => void) | null,
    play() {
      audio.played += 1;
      audio.paused = false;
      if (audio.currentTime < 0) audio.currentTime = 0;
      if (audio.deny) return Promise.reject(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
      if (audio.fail) return Promise.reject(new Error("missing clip"));
      return Promise.resolve();
    },
    pause() {
      audio.paused = true;
    },
  };
  return audio;
}
