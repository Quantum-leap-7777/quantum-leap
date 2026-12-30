import type { Locale } from "../i18n/locales";

/**
 * Spoken form only. The page still shows the written words.
 * Acronyms are spelled so a compact iOS voice does not invent a pronunciation.
 * Menu names and the visible copy are not changed here.
 */

type SpeechWords = {
  and: string;
  example: string;
  thatIs: string;
  versus: string;
  layer: string;
  ether: string;
  zeroX: string;
  or: string;
  postQuantum: string;
};

const WORDS: Record<Locale, SpeechWords> = {
  en: {
    and: "and",
    example: "for example",
    thatIs: "that is",
    versus: "versus",
    layer: "layer two",
    ether: "ether",
    zeroX: "zero x",
    or: "or",
    postQuantum: "post-quantum",
  },
  es: {
    and: "y",
    example: "por ejemplo",
    thatIs: "es decir",
    versus: "frente a",
    layer: "capa dos",
    ether: "éter",
    zeroX: "cero equis",
    or: "o",
    postQuantum: "post-cuántico",
  },
  zh: {
    and: "和",
    example: "例如",
    thatIs: "也就是",
    versus: "对比",
    layer: "二层",
    ether: "以太",
    zeroX: "零 x",
    or: "或",
    postQuantum: "后量子",
  },
  hi: {
    and: "और",
    example: "उदाहरण के लिए",
    thatIs: "यानी",
    versus: "बनाम",
    layer: "लेयर दो",
    ether: "ईथर",
    zeroX: "ज़ीरो एक्स",
    or: "या",
    postQuantum: "पोस्ट-क्वांटम",
  },
  ar: {
    and: "و",
    example: "على سبيل المثال",
    thatIs: "أي",
    versus: "مقابل",
    layer: "الطبقة الثانية",
    ether: "إيثر",
    zeroX: "صفر إكس",
    or: "أو",
    postQuantum: "ما بعد الكم",
  },
  pt: {
    and: "e",
    example: "por exemplo",
    thatIs: "isto é",
    versus: "versus",
    layer: "camada dois",
    ether: "éter",
    zeroX: "zero x",
    or: "ou",
    postQuantum: "pós-quântico",
  },
  fr: {
    and: "et",
    example: "par exemple",
    thatIs: "c'est-à-dire",
    versus: "contre",
    layer: "couche deux",
    ether: "éther",
    zeroX: "zéro x",
    or: "ou",
    postQuantum: "post-quantique",
  },
  ja: {
    and: "と",
    example: "例えば",
    thatIs: "つまり",
    versus: "対",
    layer: "レイヤー2",
    ether: "イーサ",
    zeroX: "ゼロ エックス",
    or: "または",
    postQuantum: "ポスト量子",
  },
};

function quarterPhrase(locale: Locale, quarter: number, year: string): string {
  const index = Math.min(3, Math.max(0, quarter - 1));
  if (locale === "zh") {
    const which = ["第一", "第二", "第三", "第四"][index];
    return `${year}年${which}季度`;
  }
  if (locale === "ja") return `${year}年の第${quarter}四半期`;
  if (locale === "hi") {
    const which = ["पहली", "दूसरी", "तीसरी", "चौथी"][index];
    return `${year} की ${which} तिमाही`;
  }
  if (locale === "ar") {
    const which = ["الأول", "الثاني", "الثالث", "الرابع"][index];
    return `الربع ${which} من ${year}`;
  }
  if (locale === "es") {
    const which = ["primer", "segundo", "tercer", "cuarto"][index];
    return `el ${which} trimestre de ${year}`;
  }
  if (locale === "pt") {
    const which = ["primeiro", "segundo", "terceiro", "quarto"][index];
    return `o ${which} trimestre de ${year}`;
  }
  if (locale === "fr") {
    const which = ["premier", "deuxième", "troisième", "quatrième"][index];
    return `le ${which} trimestre de ${year}`;
  }
  const which = ["first", "second", "third", "fourth"][index];
  return `the ${which} quarter of ${year}`;
}

function pairDigits(digits: string): string {
  if (digits.length === 4) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
  return digits;
}

/** Short runs of a script this page is not written in. Latin names such as Base stay. */
function strayPattern(locale: Locale): RegExp {
  if (locale === "zh") {
    return /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Arabic}\p{Script=Devanagari}]+/gu;
  }
  if (locale === "ja") {
    return /[\p{Script=Hangul}\p{Script=Arabic}\p{Script=Devanagari}]+/gu;
  }
  if (locale === "hi") {
    return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Arabic}]+/gu;
  }
  if (locale === "ar") {
    return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Devanagari}]+/gu;
  }
  return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Arabic}\p{Script=Devanagari}]+/gu;
}

/**
 * Turn written tokens into something a device voice can say.
 * Longest tokens first, so ML-DSA-44 is not also read as ML-DSA.
 */
export function prepareSpoken(text: string, locale: Locale): string {
  const words = WORDS[locale];
  let next = text;
  const rules: Array<[RegExp, string | ((match: string, ...groups: string[]) => string)]> = [
    [/\bSLH-DSA-(\d+)\b/g, "S L H D S A $1"],
    [/\bML-DSA-(\d+)\b/g, "M L D S A $1"],
    [/\bML-DSA\b/g, "M L D S A"],
    [/\bSLH-DSA\b/g, "S L H D S A"],
    [/\bML-KEM\b/g, "M L K E M"],
    [/\bEIP-(\d+)\b/g, (_match, digits: string) => `E I P ${pairDigits(digits)}`],
    [/\bEIP\b/g, "E I P"],
    [/\bRIP-(\d+)\b/g, (_match, digits: string) => `R I P ${pairDigits(digits)}`],
    [/\bFIPS\s+(\d+)-(\d+)\b/g, "fips $1 $2"],
    [/\bFIPS\b/g, "fips"],
    [/\bNIST\b/g, "nist"],
    [/\bECDSA\b/g, "E C D S A"],
    [/\bWebAuthn\b/gi, "web auth en"],
    [/\bsecp256r1\b/gi, "secp 256 r 1"],
    [/\bP-256\b/g, "P 256"],
    [/\bES256\b/g, "E S 256"],
    [/\bCREATE2\b/g, "create 2"],
    [/\bUSDC\b/g, "U S D C"],
    [/\bENS\b/g, "E N S"],
    [/\bSDK\b/g, "S D K"],
    [/\bDAO\b/g, "D A O"],
    [/\$TOBY\b/g, "Toby"],
    [/\$TABOSHI\b/g, "Taboshi"],
    [/\$PATIENCE\b/g, "Patience"],
    [/\bAMM\b/g, "A M M"],
    [/\bLP\b/g, "L P"],
    [/(?<![\p{L}\p{N}_])Hegotá(?![\p{L}\p{N}_])/gu, "heh go tah"],
    [/(?<![\p{L}\p{N}_])Hegota(?![\p{L}\p{N}_])/gu, "heh go tah"],
    [/(?<![\p{L}\p{N}_])Bogotá(?![\p{L}\p{N}_])/gu, "boh go tah"],
    [/(?<![\p{L}\p{N}_])Bogota(?![\p{L}\p{N}_])/gu, "boh go tah"],
    [/(?<![\p{L}\p{N}_])Heze(?![\p{L}\p{N}_])/gu, "hee zee"],
    [/(?<![\p{L}\p{N}_])Izar(?![\p{L}\p{N}_])/gu, "ee zar"],
    [/\bQ([1-4])\s+(\d{4})\b/g, (_match, quarter: string, year: string) => quarterPhrase(locale, Number(quarter), year)],
    [/\bL2\b/g, words.layer],
    [/\bETH\b/g, words.ether],
    [/\bPQ\b/g, words.postQuantum],
    [/\be\.g\./gi, words.example],
    [/\bi\.e\./gi, words.thatIs],
    [/\bvs\./gi, words.versus],
    [/(\d+)\s*\/\s*(\d+)\s+words\b/gi, `$1 ${words.or} $2 words`],
    [/\b0x\b/g, words.zeroX],
    [/\s*&\s*/g, ` ${words.and} `],
  ];
  for (const [pattern, replacement] of rules) {
    next = next.replace(pattern, replacement as (match: string, ...groups: string[]) => string);
  }
  next = next.replace(strayPattern(locale), " ");
  return next.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}
