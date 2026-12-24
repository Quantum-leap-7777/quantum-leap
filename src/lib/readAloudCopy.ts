import type { Locale } from "../i18n/locales";

/**
 * Labels for the voice picker and the iPhone tip.
 * Kept out of the home chrome messages so the first-load script stays small.
 * iOS menu names stay in English: Apple’s own labels were checked in English,
 * and a translated menu name would send someone to the wrong screen.
 */

export type ReadAloudUi = {
  voice: string;
  /** First picker option: the recorded clip for this language. */
  siteVoice: string;
  tip: string;
  /** Spoken only, at the end of the last slide, step, or page. The banner on screen does not change. */
  reminder: string;
};

const TIP =
  "On iPhone or iPad, you can download a clearer free voice. In Settings, go to Accessibility, then Read & Speak, then Voices. Older iPhones call that menu Spoken Content. Choose Enhanced or Premium, then reload this page.";

const UI: Record<Locale, ReadAloudUi> = {
  en: {
    voice: "Voice",
    siteVoice: "Ava (Site voice)",
    tip: TIP,
    reminder:
      "A reminder: we will never ask for your seed phrase or private key, and we never hold your funds.",
  },
  es: {
    voice: "Voz",
    siteVoice: "Dalia (Voz del sitio)",
    tip: "En un iPhone o iPad puedes descargar una voz más clara, gratis. En Settings, entra en Accessibility, luego Read & Speak y luego Voices. En un iPhone más antiguo ese menú se llama Spoken Content. Elige Enhanced o Premium y vuelve a cargar esta página.",
    reminder:
      "Un recordatorio: nunca te pediremos tu frase de recuperación (seed phrase) ni tu clave privada (private key), y nunca tenemos tu dinero.",
  },
  zh: {
    voice: "声音",
    siteVoice: "Xiaoxiao（网站语音）",
    tip: "在 iPhone 或 iPad 上，你可以免费下载更清楚的语音。打开 Settings，进入 Accessibility，然后是 Read & Speak，然后是 Voices。较旧的 iPhone 把这个菜单叫 Spoken Content。选择 Enhanced 或 Premium，然后重新加载此页面。",
    reminder:
      "提醒一下：我们永远不会向你要助记词（seed phrase）或私钥（private key），也从不替你保管资金。",
  },
  hi: {
    voice: "आवाज़",
    siteVoice: "Swara (साइट आवाज़)",
    tip: "iPhone या iPad पर आप एक साफ़ आवाज़ मुफ़्त में डाउनलोड कर सकते हैं। Settings में Accessibility खोलें, फिर Read & Speak, फिर Voices। पुराने iPhone पर यह मेनू Spoken Content कहलाता है। Enhanced या Premium चुनें, फिर इस पेज को फिर से खोलें।",
    reminder:
      "याद रखें: हम आपसे कभी आपका सीड फ्रेज़\u00a0(seed phrase) या आपकी प्राइवेट की\u00a0(private key) नहीं माँगेंगे। आपके पैसे हम अपने पास नहीं रखते।",
  },
  ar: {
    voice: "الصوت",
    siteVoice: "Zariyah (صوت الموقع)",
    tip: "على iPhone أو iPad يمكنك تنزيل صوت أوضح مجانًا. في Settings، افتح Accessibility، ثم Read & Speak، ثم Voices. في أجهزة iPhone الأقدم اسم هذه القائمة Spoken Content. اختر Enhanced أو Premium، ثم أعد تحميل هذه الصفحة.",
    reminder:
      "تذكير: لن نطلب منك أبداً عبارة الاسترداد (seed phrase) ولا المفتاح الخاص (private key)، ولن نحتفظ بأموالك.",
  },
  pt: {
    voice: "Voz",
    siteVoice: "Francisca (Voz do site)",
    tip: "No iPhone ou iPad, você pode baixar uma voz mais clara, de graça. Em Settings, abra Accessibility, depois Read & Speak e depois Voices. Em um iPhone mais antigo, esse menu se chama Spoken Content. Escolha Enhanced ou Premium e recarregue esta página.",
    reminder:
      "Um lembrete: nunca vamos pedir sua frase de recuperação (seed phrase) nem sua chave privada (private key), e o seu dinheiro não fica com a gente.",
  },
  fr: {
    voice: "Voix",
    siteVoice: "Denise (Voix du site)",
    tip: "Sur iPhone ou iPad, vous pouvez télécharger une voix plus claire, gratuitement. Dans Settings, ouvrez Accessibility, puis Read & Speak, puis Voices. Sur un iPhone plus ancien, ce menu s’appelle Spoken Content. Choisissez Enhanced ou Premium, puis rechargez cette page.",
    reminder:
      "Un rappel\u00a0: nous ne vous demanderons jamais votre phrase secrète de récupération\u00a0(seed phrase) ni votre clé privée\u00a0(private key), et nous ne détenons jamais vos fonds.",
  },
  ja: {
    voice: "音声",
    siteVoice: "Nanami（サイト音声）",
    tip: "iPhone または iPad では、より聞き取りやすい声を無料でダウンロードできます。Settings で Accessibility、次に Read & Speak、次に Voices を開きます。古い iPhone では、このメニューは Spoken Content と呼ばれます。Enhanced または Premium を選び、このページを読み込み直してください。",
    reminder:
      "念のためです。シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。あなたのお金を預かることもありません。",
  },
};

export function readAloudUi(locale: Locale): ReadAloudUi {
  return UI[locale];
}
