import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LOCALES, LOCALE_META, pathForLocale } from "../i18n/locales";
import { getMessages } from "../i18n/messages";

const STAMP = /^(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/;

function publicFile(name: string): URL {
  return new URL(`../../public/__cursor/assets/video/${name}`, import.meta.url);
}

const VIDEO_DIR = fileURLToPath(new URL("../../public/__cursor/assets/video", import.meta.url));

/**
 * Gitignored video and caption files are absent on a fresh git checkout.
 * When the shipped video folder is present, keep the full file check.
 */
function shippedVideoPresent(): boolean {
  return existsSync(VIDEO_DIR);
}

function seconds(stamp: string): number {
  const match = stamp.match(STAMP);
  if (!match) throw new Error(stamp);
  return (
    Number(match[1]) * 3600 +
    Number(match[2]) * 60 +
    Number(match[3]) +
    Number(match[4]) / 1000
  );
}

function cues(text: string): { start: number; end: number; body: string }[] {
  const blocks = text.replace(/^\uFEFF/, "").trim().split(/\n\n+/);
  expect(blocks[0]).toBe("WEBVTT");
  return blocks.slice(1).map((block) => {
    const [timing, ...lines] = block.split("\n");
    const parts = timing.split(" --> ");
    expect(parts).toHaveLength(2);
    const body = lines.join("\n").replace(/\u200f/g, "").trim();
    return { start: seconds(parts[0]), end: seconds(parts[1]), body };
  });
}

describe("captioned welcome video", () => {
  it.skipIf(!shippedVideoPresent())("ships the English video and poster", () => {
    const video = statSync(publicFile("intro-en.mp4"));
    const poster = statSync(publicFile("intro-poster.png"));
    expect(video.size).toBeGreaterThan(20_000);
    expect(video.size).toBeLessThan(4_500_000);
    expect(poster.size).toBeGreaterThan(5_000);
  });

  it.skipIf(!shippedVideoPresent())("keeps a WebVTT file for every locale, with readable timed cues", () => {
    const english = cues(readFileSync(publicFile("intro-en.vtt"), "utf8"));
    expect(english.length).toBeGreaterThan(8);
    for (const locale of LOCALES) {
      const text = readFileSync(publicFile(`intro-${locale}.vtt`), "utf8");
      expect(text.startsWith("WEBVTT"), locale).toBe(true);
      const parsed = cues(text);
      expect(parsed, locale).toHaveLength(english.length);
      let previous = 0;
      for (const [index, cue] of parsed.entries()) {
        expect(cue.end, `${locale} ${index}`).toBeGreaterThan(cue.start);
        expect(cue.start, `${locale} ${index}`).toBeGreaterThanOrEqual(previous);
        expect(cue.body.length, `${locale} ${index}`).toBeGreaterThan(0);
        expect(cue.body.split("\n").length, `${locale} ${index}`).toBeLessThanOrEqual(2);
        expect(cue.start, `${locale} ${index}`).toBe(english[index].start);
        expect(cue.end, `${locale} ${index}`).toBe(english[index].end);
        previous = cue.end;
      }
      const plain = parsed.map((cue) => cue.body).join("\n").replaceAll("Quantum leap", "");
      expect(plain.toLowerCase(), locale).not.toMatch(/\bsafe\b/);
    }
    const hindi = readFileSync(publicFile("intro-hi.vtt"), "utf8");
    const arabic = readFileSync(publicFile("intro-ar.vtt"), "utf8");
    expect(hindi).toContain("दिखाई देना ख़तरे में होना नहीं है");
    expect(arabic).toContain("الظهور لا يعني الخطر");
  });

  it("wires the player, every caption track, and the transcript for each locale", () => {
    const player = readFileSync(new URL("../components/CaptionedIntro.tsx", import.meta.url), "utf8");
    expect(player).toContain('preload="none"');
    expect(player).toContain("playsInline");
    expect(player).toContain('poster="/__cursor/assets/video/intro-poster.png"');
    expect(player).toContain('src="/__cursor/assets/video/intro-en.mp4"');
    expect(player).toContain('kind="captions"');
    expect(player).toContain("LOCALES.map");
    expect(player).toContain("default={code === locale}");
    expect(player).toContain("<details");
    expect(player).toContain("copy.transcript");
    expect(player).toContain('data-read="skip"');
    const walk = readFileSync(new URL("../views/WalkPage.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../views/pages.tsx", import.meta.url), "utf8");
    const help = readFileSync(new URL("../views/HelpPage.tsx", import.meta.url), "utf8");
    expect(walk).toContain("<CaptionedIntro locale={locale} />");
    expect(help).toContain("<CaptionedIntro locale={locale} />");
    expect(home).toContain("m.home.videoLink");
    for (const locale of LOCALES) {
      const copy = getMessages(locale).video;
      expect(copy.transcript.length, locale).toBeGreaterThan(2);
      expect(copy.cards, locale).toHaveLength(5);
      expect(copy.cards[4], locale).toContain("**");
      expect(getMessages(locale).home.videoLink, locale).not.toBe(
        locale === "en" ? "" : getMessages("en").home.videoLink,
      );
      const href = `${pathForLocale("/paths/walk-me-through/", locale)}#watch`;
      expect(href.endsWith("/paths/walk-me-through/#watch"), locale).toBe(true);
      expect(LOCALE_META[locale].htmlLang.length).toBeGreaterThan(1);
      for (const card of copy.cards) {
        expect(card.replaceAll("Quantum leap", "").toLowerCase(), locale).not.toMatch(
          /\bsafe\b/,
        );
      }
    }
    expect(getMessages("hi").video.cards[1]).toContain("दिखाई देना ख़तरे में होना नहीं है");
    expect(getMessages("ar").video.cards[1]).toContain("الظهور لا يعني الخطر");
    for (const locale of LOCALES) {
      expect(getMessages(locale).video.cards[2], locale).toContain("Bogotá");
      expect(getMessages(locale).video.cards[2], locale).toContain("2027");
      expect(getMessages(locale).video.cards[2], locale).not.toContain("Hegotá");
    }
  });

  it("keeps the caption generator on the same Bogotá card as the transcript", () => {
    const generator = readFileSync(
      new URL("../../scripts/generate-captioned-video.py", import.meta.url),
      "utf8",
    );
    expect(getMessages("en").video.cards[2]).toContain(
      "Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet.",
    );
    expect(generator).toContain("Ethereum is planning an upgrade called Bogotá,");
    expect(generator).toContain("aimed at around March or April 2027 and not live yet.");
    expect(generator).not.toContain("Hegotá");
  });
});
