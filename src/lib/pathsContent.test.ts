import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import type { ArticleContent } from "../i18n/ArticleView";
import { collectPageReading, type ReadNode } from "./readAloud";
import { PATHS } from "./paths";

const OPEN = [
  "do-it-myself",
  "walk-me-through",
  "keep-me-safe",
  "bring-someone",
  "organizations",
] as const;

/** Asks the reader to hand over a secret. Warnings that say not to type one are fine. */
const ASKS_FOR_SECRET =
  /(?:enter|type|paste|share|send|tell us) your (?:seed|recovery words|private key)/i;

function articles(locale: (typeof LOCALES)[number]): ArticleContent[] {
  const soon = MESSAGES[locale].soon;
  return [soon.doItMyself, soon.bring, soon.org];
}

function stepsOf(article: ArticleContent): string[] {
  const section = article.sections.find((item) => item.id === "steps");
  const list = section?.blocks.find((block) => block.kind === "ol");
  return list && list.kind === "ol" ? list.items : [];
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".ts") || name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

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

function text(value: string): ReadNode {
  return { nodeType: 3, nodeName: "#text", nodeValue: value, childNodes: [] };
}

describe("the five open path guides", () => {
  it("marks all five paths as available now", () => {
    expect(PATHS.map((item) => item.slug)).toEqual([...OPEN]);
    for (const slug of OPEN) {
      expect(PATHS.find((item) => item.slug === slug)?.status).toBe("live");
    }
  });

  it("renders a short guide in every locale, with the safety promise and no secret to type", () => {
    const chrome = readFileSync(new URL("../components/SiteChrome.tsx", import.meta.url), "utf8");
    const english = readFileSync(new URL("../app/(en)/layout.tsx", import.meta.url), "utf8");
    const localized = readFileSync(new URL("../app/[locale]/layout.tsx", import.meta.url), "utf8");
    expect(chrome).toContain("<SafetyBanner />");
    expect(english).toContain("<SiteChrome");
    expect(localized).toContain("<SiteChrome");

    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      expect(messages.banner.length).toBeGreaterThan(20);
      for (const article of articles(locale)) {
        expect(article.bannerTone).toBe("live");
        expect(article.banner?.startsWith(messages.paths.statusLive)).toBe(true);
        expect(article.banner).not.toMatch(/guide only|coming soon|guides only/i);
        expect(article.banner && article.banner.length).toBeGreaterThan(10);
        const steps = stepsOf(article);
        expect(steps.length).toBeGreaterThanOrEqual(3);
        expect(steps.length).toBeLessThanOrEqual(6);
        const ids = article.sections.map((section) => section.id);
        expect(ids).toEqual(expect.arrayContaining(["need", "time", "steps"]));
        expect(ids.some((id) => id === "watch" || id === "rules")).toBe(true);
        expect(JSON.stringify(article)).not.toMatch(ASKS_FOR_SECRET);
      }
    }
  });

  it("has no input that could collect a seed phrase", () => {
    const offenders = walk(path.resolve("src")).filter((file) => {
      const source = readFileSync(file, "utf8");
      return /<input\b[^>]*(seed|recovery|private key)/i.test(source);
    });
    expect(offenders).toEqual([]);
    const actions = readFileSync(new URL("../components/PathActions.tsx", import.meta.url), "utf8");
    expect(actions).not.toContain("<input");
    expect(actions).toContain("window.location.href");
  });

  it("lets Read this to me speak the steps and skip a closed technical note", () => {
    const article = MESSAGES.en.soon.org;
    const steps = stepsOf(article);
    const curious = article.sections
      .flatMap((section) => section.blocks)
      .find((block) => block.kind === "curious");
    expect(curious && curious.kind === "curious" && curious.text).toContain("1.5.0");

    const details = (open: boolean) =>
      el(
        "details",
        open ? { open: "" } : {},
        el("summary", {}, text("For the curious:")),
        el("p", {}, text(curious && curious.kind === "curious" ? curious.text : "")),
      );
    const page = (open: boolean) =>
      el(
        "main",
        {},
        el("h1", {}, text(article.title)),
        el("ol", {}, ...steps.map((step) => el("li", {}, text(step)))),
        details(open),
      );
    const options = { addressPhrase: "your address", curiousLead: "For the curious:" };
    const closed = collectPageReading(null, page(false), options)
      .map((segment) => segment.text)
      .join("\n");
    expect(closed).toContain("List the wallets");
    expect(closed).not.toContain("1.5.0");
    expect(closed).not.toContain("Hegotá");
    expect(closed).not.toContain("Bogotá");

    const opened = collectPageReading(null, page(true), options)
      .map((segment) => segment.text)
      .join("\n");
    expect(opened).toContain("1.5.0");
    expect(opened).toContain("heh go tah");
    expect(opened).toContain("boh go tah");
    expect(opened).toContain("hee zee");
    expect(opened).toContain("ee zar");
    expect(opened).not.toContain("Hegotá");
    expect(opened).not.toContain("Bogotá");
    expect(curious && curious.kind === "curious" && curious.text).toContain("Hegotá");
    expect(curious && curious.kind === "curious" && curious.text).toContain("Bogotá");
  });

  it("uses the 29 December Hegotá split and the EIP-8151 note in every locale", () => {
    const stale = [
      "still setting its scope",
      "todavía estaba definiendo su alcance",
      "仍在确定范围",
      "अभी अपना दायरा तय कर रहा था",
      "ما تزال تحدد نطاقها",
      "ainda estava definindo o escopo",
      "définissait encore son périmètre",
      "範囲をまだ決めていました",
    ];
    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      const curious = [
        messages.soon.doItMyself.sections[2].blocks[2],
        messages.soon.org.sections[2].blocks[1],
      ];
      for (const block of curious) {
        expect(block.kind, locale).toBe("curious");
        const text = block.kind === "curious" ? block.text : "";
        expect(text, locale).toContain("Hegotá");
        expect(text, locale).toContain("Bogotá");
        expect(text, locale).toContain("Heze");
        expect(text, locale).toContain("Izar");
        expect(text, locale).toContain("EIP-8483");
        expect(text, locale).toContain("EIP-8141");
        expect(text, locale).toContain("29");
        expect(text, locale).toContain("2026");
        expect(text, locale).toContain("2027");
        expect(text, locale).toContain("https://pq.ethereum.org/faq");
        expect(text, locale).toContain("https://pq.ethereum.org/updates");
        expect(text, locale).toContain("https://forkcast.org/calls/acde/252/");
        expect(text, locale).not.toContain("17 December 2026");
        expect(text, locale).not.toContain("17 de diciembre de 2026");
        for (const phrase of stale) expect(text, locale).not.toContain(phrase);
      }
      const watch = messages.soon.org.sections[3].blocks[0];
      expect(watch.kind, locale).toBe("ul");
      const note = watch.kind === "ul" ? watch.items[3] : "";
      expect(note, locale).toContain("EIP-8151");
      expect(note, locale).toContain("ecRecover");
      expect(note, locale).toContain("ERC-2612");
      expect(note, locale).toContain("ERC-3009");
      expect(note, locale).toContain("USDC");
      expect(note, locale).toContain("EIP-1271");
      expect(note, locale).toContain("**");
      const planned = watch.kind === "ul" ? watch.items[4] : "";
      expect(planned, locale).toContain("Bogotá");
      expect(planned, locale).toContain("EIP-8141");
      expect(planned, locale).toContain("EIP-7851");
      expect(planned, locale).toContain("EIP-8151");
      expect(planned, locale).toContain("EIP-8571");
      expect(planned, locale).toContain("0x8141");
      expect(planned, locale).toContain("EIP-8565");
      expect(planned, locale).toContain("VOUCH");
      expect(planned, locale).toContain("ERC-1271");
      expect(planned, locale).toContain("2027");
      expect(planned, locale).not.toContain("Hegotá");
      expect(planned.toLowerCase(), locale).not.toMatch(/\bsafe\b/);
      const takeaway = messages.soon.doItMyself.sections[2].blocks[1];
      expect(takeaway.kind, locale).toBe("p");
      const takeawayText = takeaway.kind === "p" ? takeaway.text : "";
      expect(takeawayText, locale).toContain("Bogotá");
      expect(takeawayText, locale).toContain("2027");
      expect(takeawayText, locale).not.toContain("Hegotá");
      for (const jargon of [
        "leanSPHINCS",
        "ECDSA",
        "6.7",
        "ENS",
        "EIP-",
        "atomic",
      ]) {
        expect(takeawayText, locale).not.toContain(jargon);
      }
      expect(takeawayText.toLowerCase(), locale).not.toMatch(/\bsafe\b/);
      const curiousDetail = messages.soon.doItMyself.sections[2].blocks[2];
      const curiousText = curiousDetail.kind === "curious" ? curiousDetail.text : "";
      expect(curiousText, locale).toContain("leanSPHINCS");
      expect(curiousText, locale).toContain("6.7");
      expect(curiousText, locale).toContain("ECDSA");
      if (locale !== "en") {
        expect(note, locale).not.toBe(
          MESSAGES.en.soon.org.sections[3].blocks[0].kind === "ul"
            ? MESSAGES.en.soon.org.sections[3].blocks[0].items[3]
            : "",
        );
        expect(planned, locale).not.toBe(
          MESSAGES.en.soon.org.sections[3].blocks[0].kind === "ul"
            ? MESSAGES.en.soon.org.sections[3].blocks[0].items[4]
            : "",
        );
        expect(takeawayText, locale).not.toBe(
          MESSAGES.en.soon.doItMyself.sections[2].blocks[1].kind === "p"
            ? MESSAGES.en.soon.doItMyself.sections[2].blocks[1].text
            : "",
        );
      }
    }
    expect(MESSAGES.en.soon.doItMyself.sections[2].blocks[2]).toMatchObject({
      kind: "curious",
      text: expect.stringContaining(
        "On 29 December 2026, at [All Core Devs Execution #252](https://forkcast.org/calls/acde/252/), Ethereum core developers split Hegotá.",
      ),
    });
    const checklist = readFileSync(
      new URL("../../docs/LAUNCH-CHECKLIST.md", import.meta.url),
      "utf8",
    );
    expect(checklist).toContain("ACDE #251");
    expect(checklist).toContain("ACDE #252");
    expect(checklist).toContain("December 29, 2026");
    expect(checklist).toContain("Bogotá");
    expect(checklist).toMatch(/split Hegotá/i);
    expect(checklist).not.toMatch(/scope is due on December 17/i);
    expect(checklist).not.toMatch(/spec freeze is targeted for December 29/i);
  });

  it("names Bogotá in the everyday upgrade notes in every locale", () => {
    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      const faq = messages.faq.sections[2].blocks[2];
      const keep = messages.keep.sections[5].blocks[1];
      const takeaway = messages.soon.doItMyself.sections[2].blocks[1];
      expect(faq.kind, locale).toBe("p");
      expect(keep.kind, locale).toBe("p");
      expect(takeaway.kind, locale).toBe("p");
      const everyday = [
        messages.video.cards[2],
        messages.walk.steps[5].body,
        faq.kind === "p" ? faq.text : "",
        keep.kind === "p" ? keep.text : "",
        takeaway.kind === "p" ? takeaway.text : "",
      ];
      for (const text of everyday) {
        expect(text, locale).toContain("Bogotá");
        expect(text, locale).toContain("2027");
        expect(text, locale).not.toContain("Hegotá");
        expect(text, locale).not.toMatch(/Q1 2027|mid-2027|spring/i);
        expect(text, locale).not.toMatch(/\bEIP-/);
      }
    }
    expect(MESSAGES.en.video.cards[2]).toBe(
      "What is planned next. Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet. The goal is to let you keep your exact same wallet address and switch to a stronger quantum-resistant lock in one single step.",
    );
    expect(MESSAGES.en.walk.steps[5].body).toContain(
      "Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027, with details still being finalized, and it is not live yet.",
    );
    const faq = MESSAGES.en.faq.sections[2].blocks[2];
    const keep = MESSAGES.en.keep.sections[5].blocks[1];
    expect(faq.kind === "p" ? faq.text : "").toContain(
      "Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet",
    );
    expect(keep.kind === "p" ? keep.text : "").toContain(
      "Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet",
    );
  });

  it("keeps the welcome-video generator and llms notes on the Bogotá wording", () => {
    const generator = readFileSync(
      new URL("../../scripts/generate-captioned-video.py", import.meta.url),
      "utf8",
    );
    const full = readFileSync(new URL("../../public/llms-full.txt", import.meta.url), "utf8");
    expect(generator).toContain("Ethereum is planning an upgrade called Bogotá,");
    expect(generator).toContain("aimed at around March or April 2027 and not live yet.");
    expect(generator).not.toContain("Hegotá");
    expect(generator).not.toMatch(/Q1 2027|mid-2027/);
    expect(full).toContain("Bogotá");
    expect(full).toContain("welcome-video transcript");
    expect(full).toContain("March or April 2027");
    expect(full).toContain("split Hegotá");
    expect(full).not.toMatch(/Hegotá upgrade|called Hegotá|upgrade called Hegotá/);
  });
});

describe("one story about the five paths", () => {
  const MINI =
    "Run the quick check on a public address. Then pick a path. All five guides are ready to read now. They explain what to do. Nothing here connects a wallet or moves funds.";

  it("says all five paths are ready to read in the cards and the mini-guide", () => {
    expect(PATHS.every((item) => item.status === "live")).toBe(true);
    expect(MESSAGES.en.mini.steps[2].body).toBe(MINI);
    expect(MESSAGES.en.home.pathsLead).toContain("All five are ready to read now");
    expect(MESSAGES.en.home.pathsLead).toContain("connects a wallet or moves money");
    expect(MESSAGES.en.paths.index.lead).toContain("All five guides are ready to read now");
    expect(MESSAGES.en.paths.index.lead).toContain("connects a wallet or moves money");
    expect(MESSAGES.en.paths.statusLive).toBe("Available now.");
    expect(MESSAGES.en.paths.statusGuide).toBe("Available now.");
    expect(MESSAGES.en.walk.steps[6].body).toContain("ready to read whenever you want");
    expect(MESSAGES.en.walk.steps[6].body).toContain("never connect a wallet or move funds");
    expect(MESSAGES.en.paths.cards.walk.tagline).not.toMatch(/coming soon/i);
    expect(MESSAGES.en.paths.cards.keep.tagline).not.toMatch(/tools are ready/i);
  });

  it("does not leave a timeline or an email form in any locale", () => {
    const dropped = [
      "paths.coming.when1",
      "paths.coming.when2",
      "notify.emailLabel",
      "notify.placeholder",
      "notify.button",
      "notify.confirmation",
    ];
    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      const blob = JSON.stringify(messages);
      expect(messages.paths).not.toHaveProperty("coming");
      expect(messages.notify.title.length, locale).toBeGreaterThan(3);
      expect(messages.notify.note, locale).toMatch(/seed phrase|private key|frase|clave privada|助记词|私钥|सीड|प्राइवेट|عبارة الاسترداد|المفتاح الخاص|phrase secrète|clé privée|シードフレーズ|秘密鍵/i);
      expect(messages.mini.steps[2].body).not.toMatch(/Q1 2027|mid-2027/);
      expect(messages.paths.statusGuide).toBe(messages.paths.statusLive);
      expect(/[.。．।]$/.test(messages.paths.statusLive)).toBe(true);
      for (const key of dropped) expect(blob).not.toContain(key);
      expect(messages.soon.doItMyself.bannerTone).toBe("live");
      expect(messages.soon.bring.bannerTone).toBe("live");
      expect(messages.soon.org.bannerTone).toBe("live");
      expect(messages.keep.bannerTone).toBe("live");
      expect(blob).not.toMatch(/Guide only for now|guides only for now|guide only for now/i);
    }
  });

  it("keeps the Safe post-quantum note calm, dated, and linked in every locale", () => {
    for (const locale of LOCALES) {
      const messages = MESSAGES[locale];
      const faq = messages.faq.sections[0].blocks[7];
      const keep = messages.keep.sections[2].blocks[2];
      const org = messages.soon.org.sections[2].blocks[2];
      for (const block of [faq, keep, org]) {
        expect(block.kind, locale).toBe("p");
        const text = block.kind === "p" ? block.text : "";
        expect(text, locale).toContain("https://safe.global/pq");
        expect(text, locale).toContain("2026");
        expect(text, locale).toContain("2027");
        expect(text, locale).toContain("Safe Labs");
      }
    }
    const english = MESSAGES.en.faq.sections[0].blocks[7];
    expect(english.kind === "p" ? english.text : "").toContain("23 December 2026");
    expect(english.kind === "p" ? english.text : "").toContain("do not need to move assets today");
  });

  it("says the same thing in the README and the launch checklist", () => {
    const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
    const checklist = readFileSync(
      new URL("../../docs/LAUNCH-CHECKLIST.md", import.meta.url),
      "utf8",
    );
    for (const doc of [readme, checklist]) {
      expect(doc).toMatch(/ready to read now/i);
      expect(doc).not.toMatch(/guide only for now/i);
      expect(doc).not.toMatch(/Q1 2027|mid-2027/);
      expect(doc).not.toMatch(/still previews/i);
    }
    expect(readme).toMatch(/no email/i);
    expect(readme).not.toMatch(/Alerts are coming soon/);
    expect(readme).not.toMatch(/\(migration wizard\)|still previews/);
    expect(checklist).toMatch(/no email/i);
    expect(checklist).not.toMatch(/Alerts are coming soon/);
    expect(MESSAGES.en.paths.statusSoon).toBe("Maybe later.");
    expect(MESSAGES.en.notify.alerts).toBe("We may add alerts later.");
    expect(checklist).not.toMatch(/these three are still/i);
  });
});
