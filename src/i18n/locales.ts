/**
 * Locale ids used in URLs (`/es/faq/`). English also lives at the unprefixed
 * paths (`/faq/`) so existing links keep working.
 *
 * `pt` is Brazilian Portuguese. `zh` is Simplified Chinese.
 */

export const LOCALES = ["en", "es", "zh", "hi", "ar", "pt", "fr", "ja"] as const;

export type Locale = (typeof LOCALES)[number];

export type LocaleMeta = {
  code: Locale;
  /** BCP 47 tag for <html lang> and hreflang. */
  htmlLang: string;
  /** Name in that language's own script. */
  nativeName: string;
  dir: "ltr" | "rtl";
  /** English is the source of truth. Every other file is a machine draft. */
  status: "source" | "machine-draft";
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: "en",
    htmlLang: "en",
    nativeName: "English",
    dir: "ltr",
    status: "source",
  },
  es: {
    code: "es",
    htmlLang: "es",
    nativeName: "Español",
    dir: "ltr",
    status: "machine-draft",
  },
  zh: {
    code: "zh",
    htmlLang: "zh-Hans",
    nativeName: "中文（简体）",
    dir: "ltr",
    status: "machine-draft",
  },
  hi: {
    code: "hi",
    htmlLang: "hi",
    nativeName: "हिन्दी",
    dir: "ltr",
    status: "machine-draft",
  },
  ar: {
    code: "ar",
    htmlLang: "ar",
    nativeName: "العربية",
    dir: "rtl",
    status: "machine-draft",
  },
  pt: {
    code: "pt",
    htmlLang: "pt-BR",
    nativeName: "Português (Brasil)",
    dir: "ltr",
    status: "machine-draft",
  },
  fr: {
    code: "fr",
    htmlLang: "fr",
    nativeName: "Français",
    dir: "ltr",
    status: "machine-draft",
  },
  ja: {
    code: "ja",
    htmlLang: "ja",
    nativeName: "日本語",
    dir: "ltr",
    status: "machine-draft",
  },
};

export const LOCALE_STORAGE_KEY = "qss-locale";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function htmlLang(locale: Locale): string {
  return LOCALE_META[locale].htmlLang;
}

/** Two-letter code for the compact phone language button, such as EN or ES. */
export function localeShortCode(locale: Locale): string {
  return locale.toUpperCase();
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale].dir;
}

/**
 * Pick a launch language from the browser's list.
 * Traditional Chinese is not mapped to Simplified; it falls through.
 * Any Portuguese tag uses Brazilian Portuguese, the only Portuguese we ship.
 */
export function matchBrowserLocale(languages: readonly string[]): Locale {
  for (const raw of languages) {
    const tag = raw.toLowerCase().replace(/_/g, "-");
    if (tag === "pt" || tag.startsWith("pt-")) return "pt";
    if (tag === "zh" || tag.startsWith("zh-")) {
      if (
        tag.includes("hant") ||
        tag.includes("-tw") ||
        tag.includes("-hk") ||
        tag.includes("-mo")
      ) {
        continue;
      }
      return "zh";
    }
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return "en";
}

/** Locale prefix at the start of a pathname, or null for an English URL. */
export function localeFromPath(pathname: string): Locale | null {
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0];
  return first && isLocale(first) ? first : null;
}

export function stripLocale(pathname: string): string {
  const hashAt = pathname.indexOf("#");
  const hash = hashAt >= 0 ? pathname.slice(hashAt) : "";
  const path = hashAt >= 0 ? pathname.slice(0, hashAt) : pathname;
  const prefixed = localeFromPath(path);
  const rest = prefixed ? path.slice(prefixed.length + 1) || "/" : path;
  const withSlash = rest.startsWith("/") ? rest : `/${rest}`;
  const slashed =
    withSlash === "/" || withSlash.endsWith("/") ? withSlash : `${withSlash}/`;
  return `${slashed}${hash}`;
}

/** Build a URL for a locale. English uses the unprefixed path. */
export function pathForLocale(pathname: string, locale: Locale): string {
  // Static 404 HTML is rendered at `/_not-found/`, which is not a real page.
  if (pathname.includes("_not-found")) return locale === "en" ? "/" : `/${locale}/`;
  const bare = stripLocale(pathname.split("?")[0] || "/");
  if (locale === "en") return bare;
  if (bare === "/") return `/${locale}/`;
  return `/${locale}${bare}`;
}

export function isHomePath(pathname: string): boolean {
  const bare = stripLocale(pathname.split("#")[0] || "/");
  return bare === "/";
}

/** Arrow-key movement inside the language list. Returns null if the key is unused. */
export function movePickerIndex(
  current: number,
  key: string,
  count: number,
): number | null {
  if (count <= 0) return null;
  if (key === "ArrowDown") return (current + 1) % count;
  if (key === "ArrowUp") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

/**
 * Blocking script for <head>. Sets lang and dir before first paint, and on a
 * first visit to an unprefixed page sends the visitor to their browser language.
 * The choice is stored in localStorage only. No cookies, no network.
 */
export function localeBootScript(): string {
  return `(function(){
document.documentElement.classList.add("js");
var LOCALES=${JSON.stringify(LOCALES)};
var HTML=${JSON.stringify(Object.fromEntries(LOCALES.map((code) => [code, LOCALE_META[code].htmlLang])))};
var RTL=${JSON.stringify(LOCALES.filter((code) => LOCALE_META[code].dir === "rtl"))};
var KEY=${JSON.stringify(LOCALE_STORAGE_KEY)};
function isLocale(value){return LOCALES.indexOf(value)!==-1;}
function browser(){
  var list=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||"en"];
  for(var i=0;i<list.length;i++){
    var tag=String(list[i]||"").toLowerCase().replace(/_/g,"-");
    if(tag==="pt"||tag.indexOf("pt-")===0)return "pt";
    if(tag==="zh"||tag.indexOf("zh-")===0){
      if(tag.indexOf("hant")!==-1||tag.indexOf("-tw")!==-1||tag.indexOf("-hk")!==-1||tag.indexOf("-mo")!==-1)continue;
      return "zh";
    }
    var base=tag.split("-")[0];
    if(isLocale(base))return base;
  }
  return "en";
}
var parts=location.pathname.split("/").filter(Boolean);
var prefixed=parts.length&&isLocale(parts[0])?parts[0]:null;
var saved=null;
try{saved=localStorage.getItem(KEY);}catch(e){}
if(saved&&!isLocale(saved))saved=null;
function apply(locale){
  document.documentElement.lang=HTML[locale]||locale;
  document.documentElement.dir=RTL.indexOf(locale)!==-1?"rtl":"ltr";
}
if(prefixed){
  try{localStorage.setItem(KEY,prefixed);}catch(e){}
  apply(prefixed);
  return;
}
var locale=saved||browser();
if(!saved){try{localStorage.setItem(KEY,locale);}catch(e){}}
if(locale!=="en"){
  var path=location.pathname;
  if(path.charAt(path.length-1)!=="/")path+="/";
  var target="/"+locale+(path==="/"? "/":path);
  if(location.search)target+=location.search;
  if(location.hash)target+=location.hash;
  location.replace(target);
  return;
}
apply("en");
})();`;
}
