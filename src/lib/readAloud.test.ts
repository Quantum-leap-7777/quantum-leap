import { describe, expect, it } from "vitest";
import {
  chunkText,
  collectPageReading,
  createReadSession,
  maxChunkChars,
  parseSpeechSpeed,
  pickVoice,
  nextSpeechSpeed,
  playLabelKey,
  readerControlState,
  scrollBehavior,
  speakableText,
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
    expect(texts(collectPageReading(null, main, options))).toEqual(["Home", "Before after."]);
  });

  it("says your address instead of a raw hex value, and keeps a name", () => {
    const main = el(
      "main",
      {},
      el("p", {}, t("Checked 0x000000000000000000000000000000000000dEaD today.")),
      el("p", {}, t("vitalik.eth → 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")),
      el("p", {}, t("Short 0x849D…039d")),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual([
      "Checked your address today.",
      "vitalik.eth, your address",
      "Short your address",
    ]);
  });

  it("uses data-read-as when a passage needs a spoken form", () => {
    const main = el(
      "main",
      {},
      el("p", { "data-read-as": "the sample address" }, t("0x000000000000000000000000000000000000dEaD")),
    );
    expect(texts(collectPageReading(null, main, options))).toEqual(["the sample address"]);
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
      "Open note",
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
      "Quick check",
      "Not visible on Ethereum or Base",
      "Nothing was sent from your address.",
      "Machine-readable JSON",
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
    expect(maxChunkChars("en")).toBeGreaterThan(maxChunkChars("ja"));
    expect(maxChunkChars("ja")).toBe(maxChunkChars("zh"));
    expect(maxChunkChars("hi")).toBe(maxChunkChars("ar"));
    expect(maxChunkChars("en")).toBeLessThan(200);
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

  it("accepts a bare language tag and Simplified Chinese", () => {
    expect(pickVoice([{ lang: "en" }], "en")?.lang).toBe("en");
    expect(pickVoice([{ lang: "zh-Hans" }], "zh")?.lang).toBe("zh-Hans");
    expect(pickVoice([{ lang: "pt" }], "pt")?.lang).toBe("pt");
  });
});

describe("controls", () => {
  it("hides the control when speech is unsupported", () => {
    expect(readerControlState({ phase: "idle", voice: "missing" }).hidden).toBe(true);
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
    let pauses = 0;
    let resumes = 0;
    let cancels = 0;
    const phases: string[] = [];
    const segments: number[] = [];
    const session = createReadSession({
      synth: {
        speak(utterance) {
          spoken.push(utterance);
        },
        pause() {
          pauses += 1;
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
    expect(spoken[0]?.lang).toBe("en");
    expect(spoken[0]?.rate).toBe(0.8);
    expect(session.phase()).toBe("playing");

    session.pause();
    expect(pauses).toBe(1);
    expect(session.phase()).toBe("paused");
    session.resume();
    expect(resumes).toBe(1);

    spoken[0]?.onend?.();
    expect(spoken.map((item) => item.text)).toEqual(["First sentence.", "Second sentence."]);
    spoken[1]?.onend?.();
    expect(session.phase()).toBe("idle");
    expect(segments.at(-1)).toBe(-1);

    session.play();
    session.stop();
    expect(cancels).toBe(1);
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
        pause() {},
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
  });
});
