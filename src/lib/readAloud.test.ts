import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../i18n/messages";
import {
  SPEEDS,
  chunkText,
  chunkWindow,
  SPEECH_VOICE_KEY,
  applyReadingFollow,
  bannerPlan,
  chooseVoice,
  collectPageReading,
  createReadSession,
  isDispreferredVoice,
  isExcludedVoice,
  isIosDevice,
  matchLockedVoice,
  maxChunkChars,
  paneVisibilityKey,
  parseSpeechSpeed,
  pickVoice,
  piecesFromSegments,
  queueStep,
  readingFollowAction,
  readingViewKey,
  nextSpeechSpeed,
  playLabelKey,
  readerControlState,
  scrollBehavior,
  sequencePlace,
  shouldKeepLockedVoice,
  shouldOfferVoiceDownload,
  speakableText,
  speechErrorStopsPlayback,
  withBannerSpeech,
  voiceStorageId,
  voiceTier,
  withSentencePause,
  withoutCuriousTail,
  type ReadNode,
  type UtteranceLike,
  type VoiceLike,
} from "./readAloud";

const options = { addressPhrase: "your address", curiousLead: "For the curious:" };

function el(name: string, attrs: Record<string, string>, ...kids: ReadNode[]): ReadNode {
  return {
    nodeType: 1,
    nodeName: name,
    childNodes: kids,
    getAttribute(attr) {
      return Object.prototype.hasOwnProperty.call(attrs, attr) ? attrs[attr] : null;
    },
  };
}

function t(value: string): ReadNode {
  return { nodeType: 3, nodeName: "#text", nodeValue: value };
}

function texts(nodes: { text: string }[]): string[] {
  return nodes.map((node) => node.text);
}

describe("readable text", () => {
  it("reads the safety banner first, then headings and paragraphs in order", () => {
    const banner = el("div", { "data-read": "block" }, t("We never ask for a seed phrase."));
    const main = el(
      "main",
      {},
      el("h1", {}, t("See if a key has been shown.")),
      el("p", {}, t("Nothing moves.")),
      el("ul", {}, el("li", {}, t("Paste an address.")), el("li", {}, t("Read the result."))),
    );
    expect(texts(collectPageReading(banner, main, options))).toEqual([
      "We never ask for a seed phrase.",
      "See if a key has been shown.",
      "Nothing moves.",
      "Paste an address.",
      "Read the result.",
    ]);
  });

  it("reads Japanese phrase breaks as the same words, without extra spaces", () => {
    const main = el(
      "main",
      {},
      el(
        "h1",
        {},
        t("暗号資産を"),
        el("wbr", {}),
        t("しまう"),
        el("wbr", {}),
        t("ウォレットの鍵が、見えているかを見てみます。何も動きません。"),
      ),
    );
    expect(texts(collectPageReading(null, main, { ...options, locale: "ja" }))).toEqual([
      "暗号資産をしまうウォレットの鍵が、見えているかを見てみます。何も動きません。",
    ]);
  });

  it("reads a kept Chinese label without adding spaces", () => {
    const main = el(
      "main",
      {},
      el(
        "p",
        {},
        t("我们永远不会向你要"),
        el("span", { class: "keep-label" }, t("助记词（seed phrase）")),
        t("或"),
        el("span", { class: "banner-keep" }, t("私钥（private key）")),
        t("。"),
      ),
    );
    expect(texts(collectPageReading(null, main, { ...options, locale: "zh" }))).toEqual([
      "我们永远不会向你要助记词（seed phrase）或私钥（private key）。",
    ]);
  });

  it("reads a kept English label without adding spaces", () => {
    const main = el(
      "main",
      {},
      el(
        "p",
        {},
        t("秘密鍵（"),
        el("span", { class: "ja-keep" }, t("private key")),
        t("）の入力を求めることはありません。"),
      ),
    );
    expect(texts(collectPageReading(null, main, { ...options, locale: "ja" }))).toEqual([
      "秘密鍵（private key）の入力を求めることはありません。",
    ]);
  });

  it("skips navigation, footer, buttons, icons, code, and data-skip", () => {
    const main = el(
      "main",
      {},
      el("nav", {}, el("a", {}, t("Quick check"))),
      el("h1", {}, t("Home")),
      el("p", {}, t("Before "), el("code", {}, t("0xabc")), t(" after.")),
      el("button", {}, t("Check address")),
      el("svg", {}, t("icon")),
      el("p", { "data-skip": "" }, t("Do not read this.")),
      el("p", { "data-read": "skip" }, t("Skip this too.")),
      el("footer", {}, el("p", {}, t("Footer blurb."))),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual(["Home.", "Before after."]);
  });

  it("skips a field-guide role the page has hidden", () => {
    const main = el(
      "main",
      {},
      el("h2", {}, t("AI")),
      el("section", { id: "people" }, el("p", {}, t("Everyday payments."))),
      el("section", { id: "traders" }, el("p", {}, t("Trader notes."))),
    );
    const spoken = texts(
      collectPageReading(null, main, {
        ...options,
        skipNode: (node) => node.getAttribute?.("id") === "traders",
      }),
    );
    expect(spoken.join(" ")).toContain("Everyday payments.");
    expect(spoken.join(" ")).not.toContain("Trader notes.");
  });

  it("says your address instead of a raw hex value, and keeps a name", () => {
    const main = el(
      "main",
      {},
      el("p", {}, t("Checked 0x000000000000000000000000000000000000dEaD today.")),
      el("p", {}, t("vitalik.eth → 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")),
      el("p", {}, t("vitalik.eth ← 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")),
      el(
        "p",
        {},
        el("bdi", {}, t("vitalik.eth")),
        t(" "),
        el("span", {}, t("←")),
        t(" "),
        el("bdi", { dir: "ltr" }, t("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")),
      ),
      el("p", {}, t("Short 0x849D…039d")),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual([
      "Checked your address today.",
      "vitalik.eth, your address.",
      "vitalik.eth, your address.",
      "vitalik.eth, your address.",
      "Short your address.",
    ]);
  });

  it("uses data-read-as when a passage needs a spoken form", () => {
    const main = el(
      "main",
      {},
      el("p", { "data-read-as": "the sample address" }, t("0x000000000000000000000000000000000000dEaD")),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual(["the sample address."]);
  });

  it("skips a For the curious line unless that passage is expanded", () => {
    const main = el(
      "main",
      {},
      el(
        "p",
        {},
        t("It is still a normal account. For the curious: the technical name is EIP-7702."),
      ),
      el(
        "details",
        {},
        el("summary", {}, t("What is a contract?")),
        el("p", {}, t("For the curious: the bytecode.")),
      ),
      el(
        "details",
        { open: "" },
        el("summary", {}, t("Open note")),
        el("p", {}, t("For the curious: now you can hear this.")),
      ),
      el("p", {}, t("Plain. "), el("span", { "data-read": "curious" }, t("Extra technical note."))),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual([
      "It is still a normal account.",
      "What is a contract?",
      "Open note.",
      "For the curious: now you can hear this.",
      "Plain.",
    ]);
  });

  it("reads the check result once it is in the page, and skips closed machine JSON", () => {
    const main = el(
      "main",
      {},
      el("h2", {}, t("Quick check")),
      el(
        "section",
        {},
        el("h3", {}, t("Not visible on Ethereum or Base")),
        el("p", {}, t("Nothing was sent from your address.")),
        el(
          "details",
          {},
          el("summary", {}, t("Machine-readable JSON")),
          el("pre", {}, el("code", {}, t('{"address":"0x123"}'))),
        ),
      ),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual([
      "Quick check.",
      "Not visible on Ethereum or Base.",
      "Nothing was sent from your address.",
      "Machine-readable JSON.",
    ]);
  });
});

describe("chunking", () => {
  it("keeps a short paragraph whole and splits a long one on sentences", () => {
    expect(chunkText("Nothing moves.", 160)).toEqual(["Nothing moves."]);
    const long = "A".repeat(40) + ". " + "B".repeat(40) + ". " + "C".repeat(40) + ".";
    expect(chunkText(long, 50)).toEqual(["A".repeat(40) + ".", "B".repeat(40) + ".", "C".repeat(40) + "."]);
  });

  it("splits an oversized sentence on words, and splits Japanese on the period", () => {
    const sentence = "alpha beta gamma delta epsilon zeta eta theta";
    expect(chunkText(sentence, 20)).toEqual(["alpha beta gamma", "delta epsilon zeta", "eta theta"]);
    expect(chunkText("最初の文です。次の文です。", 12)).toEqual(["最初の文です。", "次の文です。"]);
  });

  it("uses a shorter cap for Japanese, Chinese, Hindi, and Arabic", () => {
    expect(maxChunkChars("en")).toBe(300);
    expect(chunkWindow("en")).toEqual({ min: 180, max: 300 });
    expect(chunkWindow("es").max).toBe(chunkWindow("fr").max);
    expect(chunkWindow("pt").min).toBe(180);
    expect(maxChunkChars("en")).toBeGreaterThan(maxChunkChars("ja"));
    expect(maxChunkChars("ja")).toBe(maxChunkChars("zh"));
    expect(chunkWindow("ja")).toEqual({ min: 60, max: 120 });
    expect(maxChunkChars("hi")).toBe(maxChunkChars("ar"));
    expect(chunkWindow("hi")).toEqual({ min: 120, max: 200 });
    expect(maxChunkChars("en")).toBeLessThanOrEqual(320);
    expect(chunkWindow("en").min).toBeGreaterThanOrEqual(180);
  });

  it("groups short sentences into one steady chunk and keeps a real pause", () => {
    const sentence = "Paste a public address and read the result.";
    const segments = [sentence, sentence, sentence, sentence, sentence, sentence].map((text) => ({
      text,
    }));
    const pieces = piecesFromSegments(segments, 240, 180);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.length).toBeLessThan(segments.length);
    for (const piece of pieces.slice(0, -1)) {
      expect(piece.text.length).toBeGreaterThanOrEqual(180);
      expect(piece.text.length).toBeLessThanOrEqual(240);
    }
    expect(pieces.at(-1)!.text.length).toBeLessThanOrEqual(240);
    expect(pieces[0]?.text.endsWith(".")).toBe(true);
  });

  it("keeps a sentence with commas in one chunk when it fits in 300 characters", () => {
    const sentence = `${"alpha, ".repeat(40)}omega.`;
    expect(sentence.length).toBeGreaterThan(240);
    expect(sentence.length).toBeLessThanOrEqual(300);
    expect(chunkText(sentence, chunkWindow("en").max)).toEqual([sentence]);
    expect(chunkText(sentence, 240).some((part) => part.endsWith(","))).toBe(false);
  });
});

describe("voice selection", () => {
  const voices: VoiceLike[] = [
    { lang: "en-US", name: "Samantha" },
    { lang: "en-GB", name: "Daniel", default: true },
    { lang: "es-MX", name: "Paulina" },
    { lang: "fr-FR", name: "Thomas" },
    { lang: "pt-PT", name: "Joana" },
    { lang: "pt-BR", name: "Luciana" },
    { lang: "zh-TW", name: "Meijia" },
    { lang: "zh-CN", name: "Tingting" },
    { lang: "ja-JP", name: "Kyoko" },
    { lang: "hi-IN", name: "Lekha" },
    { lang: "ar-SA", name: "Maged" },
  ];

  it("picks a voice for the page language and never a different language", () => {
    expect(pickVoice(voices, "en")?.name).toBe("Daniel");
    expect(pickVoice(voices, "es")?.lang).toBe("es-MX");
    expect(pickVoice(voices, "fr")?.lang).toBe("fr-FR");
    expect(pickVoice(voices, "pt")?.lang).toBe("pt-BR");
    expect(pickVoice(voices, "zh")?.lang).toBe("zh-CN");
    expect(pickVoice(voices, "ja")?.lang).toBe("ja-JP");
    expect(pickVoice(voices, "hi")?.lang).toBe("hi-IN");
    expect(pickVoice(voices, "ar")?.lang).toBe("ar-SA");
    expect(pickVoice([{ lang: "en-US" }], "ja")).toBeNull();
    expect(pickVoice([{ lang: "zh-TW" }, { lang: "zh-HK" }], "zh")).toBeNull();
    expect(pickVoice([{ lang: "pt-PT" }], "pt")).toBeNull();
    expect(pickVoice([], "en")).toBeNull();
  });

  it("prefers an enhanced or Siri voice and refuses a compact or novelty default", () => {
    const compact = { lang: "en-US", name: "Samantha (Compact)", default: true, voiceURI: "compact" };
    const enhanced = {
      lang: "en-US",
      name: "Samantha (Enhanced)",
      localService: true,
      voiceURI: "enhanced",
    };
    const fred = { lang: "en-US", name: "Fred", default: true, voiceURI: "fred" };
    const siri = { lang: "en-US", name: "Samantha (Siri)", localService: true, voiceURI: "siri" };
    expect(isDispreferredVoice(compact)).toBe(true);
    expect(isDispreferredVoice(fred)).toBe(true);
    expect(isDispreferredVoice(enhanced)).toBe(false);
    expect(pickVoice([compact, fred, enhanced], "en")).toBe(enhanced);
    expect(pickVoice([compact, siri], "en")).toBe(siri);
    expect(pickVoice([fred], "en")).toBeNull();
    expect(pickVoice([compact, fred], "en")).toBe(compact);
  });

  it("ranks premium above enhanced, using the voice URI, and never speaks Eloquence", () => {
    const premium = {
      lang: "en-US",
      name: "Samantha",
      localService: true,
      voiceURI: "com.apple.voice.premium.en-US.Samantha",
    };
    const enhanced = {
      lang: "en-US",
      name: "Samantha (Enhanced)",
      localService: true,
      voiceURI: "com.apple.voice.enhanced.en-US.Samantha",
    };
    const siri = {
      lang: "en-US",
      name: "Samantha",
      localService: true,
      voiceURI: "com.apple.ttsbundle.siri_female_en-US",
    };
    const eddy = { lang: "en-US", name: "Eddy", voiceURI: "com.apple.eloquence.en-US.Eddy" };
    const grandma = { lang: "en-US", name: "Grandma", default: true };
    expect(voiceTier(premium)).toBe("premium");
    expect(voiceTier(siri)).toBe("siri");
    expect(voiceTier(enhanced)).toBe("enhanced");
    expect(pickVoice([enhanced, siri], "en")).toBe(siri);
    expect(isExcludedVoice(eddy)).toBe(true);
    expect(isExcludedVoice(grandma)).toBe(true);
    expect(pickVoice([enhanced, premium], "en")).toBe(premium);
    expect(pickVoice([eddy, enhanced], "en")).toBe(enhanced);
    expect(pickVoice([eddy, grandma], "en")).toBeNull();
    expect(pickVoice([grandma, { lang: "en-US", name: "Samantha", voiceURI: "compact" }], "en")?.name).toBe(
      "Samantha",
    );
  });

  it("remembers a chosen voice and ignores a saved novelty voice", () => {
    const premium = {
      lang: "en-US",
      name: "Samantha",
      voiceURI: "com.apple.voice.premium.en-US.Samantha",
    };
    const compact = {
      lang: "en-US",
      name: "Samantha",
      voiceURI: "com.apple.voice.compact.en-US.Samantha",
    };
    const fred = { lang: "en-US", name: "Fred", voiceURI: "fred" };
    expect(SPEECH_VOICE_KEY).toBe("qss-voice");
    expect(chooseVoice([compact, premium], "en", null)?.voiceURI).toContain("premium");
    expect(chooseVoice([compact, premium], "en", voiceStorageId(compact))?.voiceURI).toContain("compact");
    expect(chooseVoice([compact, fred], "en", voiceStorageId(fred))?.name).toBe("Samantha");
    expect(shouldOfferVoiceDownload([compact], "en")).toBe(true);
    expect(shouldOfferVoiceDownload([premium], "en")).toBe(false);
    expect(shouldOfferVoiceDownload([premium, compact], "en")).toBe(false);
    expect(shouldOfferVoiceDownload([], "en")).toBe(false);
  });

  it("treats an iPhone and an iPad as the devices that can download a voice", () => {
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" })).toBe(true);
    expect(isIosDevice({ userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)" })).toBe(true);
    expect(
      isIosDevice({
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        platform: "MacIntel",
        maxTouchPoints: 5,
      }),
    ).toBe(true);
    expect(
      isIosDevice({
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        platform: "MacIntel",
        maxTouchPoints: 0,
      }),
    ).toBe(false);
  });

  it("locks one voice for the session and does not follow a different language match", () => {
    const locked = { lang: "en-US", name: "Samantha (Enhanced)", voiceURI: "com.apple.voice.enhanced" };
    const replaced = { lang: "en-US", name: "Samantha (Enhanced)", voiceURI: "com.apple.voice.enhanced" };
    const other = { lang: "en-US", name: "Fred", voiceURI: "fred" };
    expect(matchLockedVoice(locked, [locked, other])).toBe(locked);
    expect(matchLockedVoice(locked, [other, replaced])).toBe(replaced);
    expect(matchLockedVoice(locked, [other])).toBe(locked);
    expect(shouldKeepLockedVoice("playing")).toBe(true);
    expect(shouldKeepLockedVoice("paused")).toBe(true);
    expect(shouldKeepLockedVoice("idle")).toBe(false);
  });

  it("accepts a bare language tag and Simplified Chinese", () => {
    expect(pickVoice([{ lang: "en" }], "en")?.lang).toBe("en");
    expect(pickVoice([{ lang: "zh-Hans" }], "zh")?.lang).toBe("zh-Hans");
    expect(pickVoice([{ lang: "pt" }], "pt")?.lang).toBe("pt");
  });
});

describe("controls", () => {
  it("keeps the control available when speech is unsupported, so a recorded clip can still play", () => {
    const missing = readerControlState({ phase: "idle", voice: "missing" });
    expect(missing.hidden).toBe(false);
    expect(missing.playDisabled).toBe(false);
    expect(readerControlState({ phase: "idle", voice: "missing", asked: true }).showNoVoice).toBe(true);
  });

  it("keeps a missing voice off the page until the visitor taps Read", () => {
    const waiting = readerControlState({ phase: "idle", voice: "none", asked: false });
    expect(waiting.hidden).toBe(false);
    expect(waiting.playDisabled).toBe(false);
    expect(waiting.showNoVoice).toBe(false);
    expect(waiting.showExtras).toBe(false);
    const asked = readerControlState({ phase: "idle", voice: "none", asked: true });
    expect(asked.showNoVoice).toBe(true);
    expect(asked.showExtras).toBe(false);
    expect(readerControlState({ phase: "idle", voice: "pending" }).showNoVoice).toBe(false);
  });

  it("tracks play, pause, and stop, and cycles one speed control", () => {
    expect(playLabelKey("idle")).toBe("play");
    expect(playLabelKey("playing")).toBe("pause");
    expect(playLabelKey("paused")).toBe("resume");
    const playing = readerControlState({ phase: "playing", voice: "ready" });
    expect(playing.playPressed).toBe(true);
    expect(playing.playDisabled).toBe(false);
    expect(playing.stopDisabled).toBe(false);
    expect(playing.showExtras).toBe(true);
    expect(readerControlState({ phase: "paused", voice: "ready" }).playPressed).toBe(false);
    expect(readerControlState({ phase: "idle", voice: "ready" }).showExtras).toBe(false);
    expect(nextSpeechSpeed("slower")).toBe("normal");
    expect(nextSpeechSpeed("normal")).toBe("faster");
    expect(nextSpeechSpeed("faster")).toBe("slower");
  });

  it("speaks the next chunk when one ends, and pause, resume, and stop reach the synth", () => {
    const spoken: UtteranceLike[] = [];
    let resumes = 0;
    let cancels = 0;
    const phases: string[] = [];
    const segments: number[] = [];
    const session = createReadSession({
      synth: {
        speak(utterance) {
          spoken.push(utterance);
        },
        resume() {
          resumes += 1;
        },
        cancel() {
          cancels += 1;
        },
      },
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 0,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces: [
        { text: "First sentence.", segment: 0 },
        { text: "Second sentence.", segment: 1 },
      ],
      voice: { lang: "en-US" },
      lang: "en",
      rate: 0.8,
      onSegment: (index) => segments.push(index),
      onPhase: (phase) => phases.push(phase),
    });

    session.play();
    expect(spoken.map((item) => item.text)).toEqual(["First sentence."]);
    expect(spoken[0]?.lang).toBe("en-US");
    expect(spoken[0]?.voice).toEqual({ lang: "en-US" });
    expect(spoken[0]?.rate).toBe(0.8);
    expect(spoken[0]?.pitch).toBe(1);
    expect(session.phase()).toBe("playing");

    session.pause();
    expect(cancels).toBe(2);
    expect(session.phase()).toBe("paused");
    spoken[0]?.onend?.();
    expect(spoken).toHaveLength(1);

    session.resume();
    expect(spoken.map((item) => item.text)).toEqual(["First sentence.", "First sentence."]);
    expect(spoken[1]?.voice).toBe(spoken[0]?.voice);
    expect(resumes).toBe(4);

    spoken[1]?.onend?.();
    expect(spoken.map((item) => item.text)).toEqual([
      "First sentence.",
      "First sentence.",
      "Second sentence.",
    ]);
    // The second sentence is speak() only. No cancel between chunks.
    expect(cancels).toBe(3);
    expect(spoken.slice(0, 3).every((item) => item.pitch === 1 && item.lang === "en-US")).toBe(true);
    expect(spoken[2]?.voice).toBe(spoken[0]?.voice);
    spoken[2]?.onend?.();
    expect(session.phase()).toBe("idle");
    expect(segments.at(-1)).toBe(-1);

    session.play();
    session.stop();
    expect(cancels).toBe(5);
    expect(session.phase()).toBe("idle");
    expect(phases).toContain("playing");
    expect(phases).toContain("paused");
    expect(phases).toContain("idle");
  });

  it("restarts the current chunk when the speed changes mid-reading", () => {
    const spoken: UtteranceLike[] = [];
    const session = createReadSession({
      synth: {
        speak(utterance) {
          spoken.push(utterance);
        },
        resume() {},
        cancel() {},
      },
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 0,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces: [{ text: "Hello there.", segment: 0 }],
      voice: { lang: "en-US" },
      lang: "en",
      rate: 0.8,
      onSegment: () => {},
      onPhase: () => {},
    });
    session.play();
    session.setRate(1.2);
    expect(spoken.map((item) => item.rate)).toEqual([0.8, 1.2]);
    expect(spoken.every((item) => item.text === "Hello there.")).toBe(true);
  });

  it("stores slower as the default speed and scrolls gently unless motion is reduced", () => {
    expect(parseSpeechSpeed(null)).toBe("slower");
    expect(parseSpeechSpeed("faster")).toBe("faster");
    expect(parseSpeechSpeed("nope")).toBe("slower");
    expect(scrollBehavior(false)).toBe("smooth");
    expect(scrollBehavior(true)).toBe("auto");
    expect(withoutCuriousTail("Plain. For the curious: EIP-7702.", "For the curious:", false)).toBe(
      "Plain.",
    );
    expect(speakableText("0x" + "ab".repeat(20), "your address")).toBe("your address");
    expect(SPEEDS.slower).toBeGreaterThanOrEqual(0.92);
    expect(SPEEDS.slower).toBeLessThan(1);
    expect(SPEEDS.normal).toBe(1);
    expect(SPEEDS.faster).toBeGreaterThan(1);
    expect(SPEEDS.faster).toBeLessThanOrEqual(1.12);
  });

  it("drops urls, emoji, and decorative marks, and adds a sentence pause", () => {
    expect(speakableText("See https://base.org/blog/post-quantum today.", "your address")).toBe(
      "See today.",
    );
    expect(speakableText("Hello 👋  world", "your address")).toBe("Hello world");
    expect(speakableText("  Keep   •  going  ", "your address")).toBe("Keep going");
    expect(withSentencePause("Quick check", "en")).toBe("Quick check.");
    expect(withSentencePause("Quick check.", "en")).toBe("Quick check.");
    expect(withSentencePause("What is a contract?", "es")).toBe("What is a contract?");
    expect(withSentencePause("見出し", "ja")).toBe("見出し。");
    expect(withSentencePause("标题", "zh")).toBe("标题。");
    expect(withSentencePause("عنوان", "ar")).toBe("عنوان.");
    expect(withSentencePause("शीर्षक।", "hi")).toBe("शीर्षक।");
    expect(withSentencePause("For the curious:", "en")).toBe("For the curious.");
    expect(speakableText("Wait — then go…", "your address")).toBe("Wait, then go,");
  });

  it("cancels only when the visitor starts, stops, pauses, or changes speed", () => {
    expect(queueStep("continue")).toEqual({ cancel: false, unstick: false, speak: true });
    expect(queueStep("start")).toEqual({ cancel: true, unstick: true, speak: true });
    expect(queueStep("resume")).toEqual({ cancel: true, unstick: true, speak: true });
    expect(queueStep("rate")).toEqual({ cancel: true, unstick: true, speak: true });
    expect(queueStep("voice")).toEqual({ cancel: true, unstick: true, speak: true });
    expect(queueStep("pause")).toEqual({ cancel: true, unstick: false, speak: false });
    expect(queueStep("stop")).toEqual({ cancel: true, unstick: false, speak: false });
  });

  it("keeps pitch, language, and voice on a chunk restarted for a new voice", () => {
    const spoken: UtteranceLike[] = [];
    const compact = { lang: "en-US", name: "Samantha", voiceURI: "compact" };
    const premium = { lang: "en-US", name: "Samantha", voiceURI: "com.apple.voice.premium.en-US.Samantha" };
    const session = createReadSession({
      synth: {
        speak(utterance) {
          spoken.push(utterance);
        },
        resume() {},
        cancel() {},
      },
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 0,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces: [{ text: "Hello there.", segment: 0 }],
      voice: compact,
      lang: "en",
      rate: 0.95,
      onSegment: () => {},
      onPhase: () => {},
    });
    session.play();
    session.setVoice(premium);
    expect(spoken.map((item) => item.voice)).toEqual([compact, premium]);
    expect(spoken.every((item) => item.pitch === 1 && item.lang === "en-US" && item.rate === 0.95)).toBe(true);
  });

  it("returns to a stopped state when speech is blocked, and ignores a cancel we asked for", () => {
    const spoken: UtteranceLike[] = [];
    const session = createReadSession({
      synth: {
        speak(utterance) {
          spoken.push(utterance);
        },
        resume() {},
        cancel() {},
      },
      createUtterance: (text) => ({
        text,
        lang: "",
        rate: 0,
        voice: null,
        onend: null,
        onerror: null,
      }),
      pieces: [{ text: "Hello there.", segment: 0 }],
      voice: { lang: "en-US" },
      lang: "en",
      rate: 1,
      onSegment: () => {},
      onPhase: () => {},
    });
    expect(speechErrorStopsPlayback("not-allowed")).toBe(true);
    expect(speechErrorStopsPlayback("canceled")).toBe(false);
    session.play();
    spoken[0]?.onerror?.({ error: "canceled" });
    expect(session.phase()).toBe("playing");
    spoken[0]?.onerror?.({ error: "not-allowed" });
    expect(session.phase()).toBe("idle");
  });
});

describe("follow the page that is on screen", () => {
  it("wires the reader to cancel on a slide change and on a route change", () => {
    const source = readFileSync(new URL("../components/ReadAloud.tsx", import.meta.url), "utf8");
    expect(source).toContain("readingFollowAction");
    expect(source).toContain("MutationObserver");
    expect(source).toContain(".welcome-slide, .walk-step, .welcome-intro, .page-body, .mini-guide-panel");
    expect(source).toContain("data-read-step");
    expect(source).toContain("routeClipAction");
    expect(source).toContain("haltClipAudio");
    expect(source).not.toContain("audioRef.current = null");
    expect(source).toContain("[pathname, locale]");
    expect(source).toContain("followRoute");
    expect(source).toContain('pending === "restart"');
    expect(source).toContain("bannerPlan");
    expect(source).toContain("bannerHeardRef.current = false");
    expect(source).toContain("if (started) bannerHeardRef.current = true");
    const play = source.slice(source.indexOf("function onPlay"));
    expect(play.indexOf('phase === "paused"')).toBeGreaterThan(-1);
    expect(play.indexOf("bannerHeardRef.current = false")).toBeGreaterThan(play.indexOf('phase === "paused"'));
  });

  const slideOne = [
    { id: "welcome-1", hidden: false },
    { id: "welcome-2", hidden: true },
  ];
  const slideTwo = [
    { id: "welcome-1", hidden: true },
    { id: "welcome-2", hidden: false },
  ];
  const steps = [
    { id: "walk-step", hidden: false },
    { id: "walk-step-2", hidden: true },
  ];
  const nextStep = [
    { id: "walk-step", hidden: true },
    { id: "walk-step-2", hidden: false },
  ];

  it("restarts on the next slide or the next page only while reading is playing", () => {
    const home = readingViewKey("/", slideOne);
    const nextSlide = readingViewKey("/", slideTwo);
    const help = readingViewKey("/help/", slideOne);
    expect(home).not.toBe(nextSlide);
    expect(home).not.toBe(help);
    expect(readingFollowAction("playing", home !== nextSlide)).toBe("restart");
    expect(readingFollowAction("playing", home !== help)).toBe("restart");
    expect(readingFollowAction("playing", home !== readingViewKey("/check-link/", steps))).toBe("restart");
    expect(readingFollowAction("paused", true)).toBe("stop");
    expect(readingFollowAction("idle", true)).toBe("keep");
    expect(readingFollowAction("playing", false)).toBe("keep");
  });

  it("cancels the previous slide and starts the new one while playing, and stays quiet while paused", () => {
    const playing = logFollow("playing", paneVisibilityKey(steps) !== paneVisibilityKey(nextStep));
    expect(playing.action).toBe("restart");
    expect(playing.cancel).toBe(1);
    expect(playing.start).toBe(1);

    const pausedSlide = logFollow("paused", true);
    expect(pausedSlide.action).toBe("stop");
    expect(pausedSlide.cancel).toBe(1);
    expect(pausedSlide.start).toBe(0);

    const pausedRoute = logFollow("paused", readingViewKey("/", steps) !== readingViewKey("/working-group/", steps));
    expect(pausedRoute.action).toBe("stop");
    expect(pausedRoute.start).toBe(0);

    const stopped = logFollow("idle", true);
    expect(stopped.action).toBe("keep");
    expect(stopped.cancel).toBe(0);
    expect(stopped.start).toBe(0);
  });
});

const BANNER = "We will never ask for your seed phrase or private key, and we never hold your funds.";
const REMINDER =
  "A reminder: we will never ask for your seed phrase or private key, and we never hold your funds.";

describe("safety banner while listening", () => {
  it("leaves the visible banner on every page", () => {
    expect(MESSAGES.en.banner).toBe(BANNER);
    const banner = readFileSync(new URL("../components/SafetyBanner.tsx", import.meta.url), "utf8");
    const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
    expect(banner).toContain("messages.banner");
    expect(banner).toContain("safety-banner");
    expect(banner).not.toContain('data-read="skip"');
    expect(chrome).toContain("<SafetyBanner />");
  });

  it("speaks the banner on the first view, skips it in the middle, and closes the last view", () => {
    expect(spokenView("The first slide.", true, false)).toEqual([`${BANNER}`, "The first slide."]);
    expect(spokenView("The middle slide.", false, false)).toEqual(["The middle slide."]);
    expect(spokenView("The last slide.", false, true)).toEqual(["The last slide.", REMINDER]);
    expect(spokenView("A single page.", true, true)).toEqual([BANNER, "A single page.", REMINDER]);
  });

  it("treats the last intro slide and the last walk step as the end, and a normal page as its own end", () => {
    const slides = [false, true, true, true, true].map((hidden) => ({ hidden }));
    expect(sequencePlace({ introOpen: true, slides, steps: [] })).toEqual({ index: 0, count: 5, isLast: false });
    const lastSlide = [true, true, true, true, false].map((hidden) => ({ hidden }));
    expect(sequencePlace({ introOpen: true, slides: lastSlide, steps: [] }).isLast).toBe(true);
    const steps = Array.from({ length: 7 }, (_, index) => ({ hidden: index !== 2 }));
    expect(sequencePlace({ introOpen: false, slides: [], steps })).toEqual({ index: 2, count: 7, isLast: false });
    const lastStep = Array.from({ length: 7 }, (_, index) => ({ hidden: index !== 6 }));
    expect(sequencePlace({ introOpen: false, slides: [], steps: lastStep }).isLast).toBe(true);
    expect(sequencePlace({ introOpen: false, slides: [], steps: [] })).toEqual({ index: 0, count: 1, isLast: true });
  });

  it("does not repeat the banner when the next slide starts on its own, and says it again after Play", () => {
    const heard = listeningSession();
    expect(heard.play(false)).toEqual({ opening: true, closing: false });
    expect(heard.advance(false)).toEqual({ opening: false, closing: false });
    expect(heard.advance(true)).toEqual({ opening: false, closing: true });
    expect(heard.play(false)).toEqual({ opening: true, closing: false });
    expect(heard.advance(false)).toEqual({ opening: false, closing: false });
    expect(heard.play(true)).toEqual({ opening: true, closing: true });
  });
});

function spokenView(body: string, fresh: boolean, isLast: boolean): string[] {
  const plan = bannerPlan(fresh, isLast);
  const page = collectPageReading(
    plan.opening ? el("div", { "data-read": "block" }, t(BANNER)) : null,
    el("main", {}, el("p", {}, t(body))),
    options,
  );
  return texts(
    withBannerSpeech(page, plan, null, {
      text: REMINDER,
      node: { nodeType: 3, nodeName: "#text", nodeValue: REMINDER },
    }),
  );
}

function listeningSession() {
  let heard = false;
  return {
    play(isLast: boolean) {
      heard = false;
      return this.view(isLast);
    },
    advance(isLast: boolean) {
      return this.view(isLast);
    },
    view(isLast: boolean) {
      const plan = bannerPlan(!heard, isLast);
      heard = true;
      return plan;
    },
  };
}

describe("recorded clip hides the device voice menu", () => {
  it("never renders a voice selector or the iPhone voice tip", () => {
    const reader = readFileSync(new URL("../components/ReadAloud.tsx", import.meta.url), "utf8");
    expect(reader).not.toContain("<select");
    expect(reader).not.toContain("read-aloud-voice");
    expect(reader).not.toContain("read-aloud-tip");
    expect(reader).not.toContain("showPicker");
    expect(reader).not.toContain("showTip");
    expect(reader).not.toContain("onVoice");
    expect(reader).not.toContain("SITE_VOICE_ID");
    expect(reader).not.toContain("SPEECH_VOICE_KEY");
    expect(reader).not.toContain("__site__");
    expect(reader).toContain("read-aloud-play");
    expect(reader).toContain("read-aloud-stop");
    expect(reader).toContain("read-aloud-speed");
    const halt = readFileSync(new URL("./readAloudAudio.ts", import.meta.url), "utf8");
    const stop = halt.slice(halt.indexOf("export function haltClipAudio"), halt.indexOf("export function swapClipAudio"));
    expect(stop).toContain("audio.pause()");
    expect(stop).toContain("audio.currentTime = 0");
    expect(stop).not.toContain("audio.src");
    expect(stop).not.toContain(".load");
  });

  it("plays the recorded clip on tap even if a phone voice was saved earlier", () => {
    const reader = readFileSync(new URL("../components/ReadAloud.tsx", import.meta.url), "utf8");
    const start = reader.slice(reader.indexOf("function startListening"), reader.indexOf("function onPlay"));
    expect(start).toContain("if (view && clipFitsCurrentView())");
    expect(start).toContain("return startClip(view.src, view.startAt, fallback)");
    expect(start).not.toContain("usesSiteVoice");
    expect(start).not.toContain("await");
    const play = reader.slice(reader.indexOf("function onPlay"), reader.indexOf("function onStop"));
    expect(play).toContain("startListening()");
    expect(play).not.toContain("await");
    const clip = reader.slice(reader.indexOf("function startClip"), reader.indexOf("function startListening"));
    expect(clip).toContain("session.play()");
    expect(clip).not.toContain("await");
  });
});

function logFollow(phase: "idle" | "playing" | "paused", contentChanged: boolean) {
  let cancel = 0;
  let start = 0;
  const action = applyReadingFollow(phase, contentChanged, {
    cancel: () => {
      cancel += 1;
    },
    start: () => {
      start += 1;
    },
  });
  return { action, cancel, start };
}
