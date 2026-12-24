import { describe, expect, it } from "vitest";
import { en } from "./messages/en";
import { chromeMessages, homeClientPayload } from "./slices";

describe("each page carries only the strings it renders", () => {
  it("keeps other pages' articles out of the home client payload", () => {
    const payload = JSON.stringify(homeClientPayload(en));
    const full = JSON.stringify(en);
    expect(payload.length).toBeLessThan(full.length / 2);
    expect(payload).toContain(en.banner);
    expect(payload).toContain(en.checker.title);
    expect(payload).toContain(en.intro.slides[0].title);
    expect(payload).toContain(en.paths.cards.walk.title);
    expect(payload).not.toContain("Questions people ask");
    expect(payload).not.toContain("It is not a company, and it does not hold funds.");
    expect(payload).not.toContain("What we will never ask for");
    expect(payload).not.toContain("No question is too basic.");
    expect(payload).not.toContain("These are habits, not a migration.");
    expect(payload).not.toContain("This path is for you if you are comfortable doing the steps alone.");
    expect(payload).not.toContain("They help you read. They never need your secrets.");
    expect(payload).not.toContain("It does not name one product as the answer.");
    expect(payload).not.toContain("Seven short steps.");
    expect(payload).not.toContain("Do not pay anyone who says they can get it back.");
    expect(payload).not.toContain("Five areas, and three roles inside each one.");
    expect(payload).not.toContain(en.safety.fieldBody);
    expect(payload).not.toContain(en.guardrails.lead);
  });

  it("gives the shell the safety promise and not the checker article", () => {
    const chrome = chromeMessages(en);
    expect(chrome.banner).toContain("seed phrase");
    expect(JSON.stringify(chrome)).not.toContain(en.checker.intro);
    expect("faq" in chrome).toBe(false);
    expect("home" in chrome).toBe(false);
  });
});
