import { describe, expect, it } from "vitest";
import { LOCALES, type Locale } from "../i18n/locales";
import { MESSAGES } from "../i18n/messages";
import { readAloudUi } from "./readAloudCopy";

const GLOSSARY: Record<Locale, [string, string]> = {
  en: ["seed phrase", "private key"],
  es: ["frase de recuperación", "clave privada"],
  zh: ["助记词", "私钥"],
  hi: ["सीड फ्रेज़", "प्राइवेट की"],
  ar: ["عبارة الاسترداد", "المفتاح الخاص"],
  pt: ["frase de recuperação", "chave privada"],
  fr: ["phrase secrète de récupération", "clé privée"],
  ja: ["シードフレーズ", "秘密鍵"],
};

const ENGLISH_TIP =
  "On iPhone or iPad, you can download a clearer free voice. In Settings, go to Accessibility, then Read & Speak, then Voices. Older iPhones call that menu Spoken Content. Choose Enhanced or Premium, then reload this page.";

describe("read aloud voice copy", () => {
  it("keeps the English tip on the checked iPhone path", () => {
    expect(readAloudUi("en").tip).toBe(ENGLISH_TIP);
    expect(readAloudUi("en").voice).toBe("Voice");
    expect(readAloudUi("en").siteVoice).toBe("Ava (Site voice)");
  });

  it("names the recorded site voice first in every language", () => {
    expect(readAloudUi("es").siteVoice).toBe("Dalia (Voz del sitio)");
    expect(readAloudUi("zh").siteVoice).toBe("Xiaoxiao（网站语音）");
    expect(readAloudUi("hi").siteVoice).toBe("Swara (साइट आवाज़)");
    expect(readAloudUi("ar").siteVoice).toBe("Zariyah (صوت الموقع)");
    expect(readAloudUi("pt").siteVoice).toBe("Francisca (Voz do site)");
    expect(readAloudUi("fr").siteVoice).toBe("Denise (Voix du site)");
    expect(readAloudUi("ja").siteVoice).toBe("Nanami（サイト音声）");
    for (const locale of LOCALES) {
      expect(readAloudUi(locale).siteVoice.length).toBeGreaterThan(0);
    }
  });

  it("has a short voice label and the same menu names in every language", () => {
    for (const locale of LOCALES) {
      const copy = readAloudUi(locale);
      expect(copy.voice.length).toBeGreaterThan(0);
      expect(copy.tip).toContain("Read & Speak");
      expect(copy.tip).toContain("Spoken Content");
      expect(copy.tip).toContain("Enhanced");
      expect(copy.tip).toContain("Premium");
      expect(copy.tip).toContain("Settings");
      expect(copy.tip).toContain("Accessibility");
      expect(copy.tip).toContain("Voices");
    }
  });

  it("closes with a reminder that uses the glossary, and leaves the visible banner alone", () => {
    expect(readAloudUi("en").reminder).toBe(
      "A reminder: we will never ask for your seed phrase or private key, and we never hold your funds.",
    );
    expect(MESSAGES.en.banner).toBe(
      "We will never ask for your seed phrase or private key, and we never hold your funds.",
    );
    for (const locale of LOCALES) {
      const reminder = readAloudUi(locale).reminder;
      const [seed, key] = GLOSSARY[locale];
      expect(reminder).toContain(seed);
      expect(reminder).toContain(key);
      expect(reminder).not.toBe(MESSAGES[locale].banner);
      expect(MESSAGES[locale].banner).toContain(seed);
      expect(MESSAGES[locale].banner).toContain(key);
      if (locale !== "en") {
        expect(reminder).toContain("seed phrase");
        expect(reminder).toContain("private key");
      }
    }
  });
});
