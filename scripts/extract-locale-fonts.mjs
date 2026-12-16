/**
 * Copy self-hosted font files into public/fonts.
 * Nunito stays in the main stylesheet. Everything else is linked per locale,
 * so an English page never requests Chinese, Japanese, Arabic, or Devanagari CSS.
 *
 * Heading faces (weight 500, the shared weight every family actually ships):
 *   Latin pages: Fredoka
 *   Hindi: Baloo 2, on top of Noto Sans Devanagari for body text
 *   Japanese: M PLUS Rounded 1c, subset to heading glyphs plus the brand name
 *   Chinese and Arabic: no rounded face
 */
import fs from "node:fs";
import path from "node:path";
import subsetFont from "subset-font";
import { headingText, unicodeRange } from "./heading-glyphs.mjs";

const packs = {
  ar: "noto-sans-arabic",
  hi: "noto-sans-devanagari",
  zh: "noto-sans-sc",
  ja: "noto-sans-jp",
};

const outDir = path.resolve("public/fonts");
const filesDir = path.join(outDir, "files");
const licenseDir = path.resolve("public/font-licenses");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(filesDir, { recursive: true });
fs.mkdirSync(licenseDir, { recursive: true });

const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const DEVANAGARI_RANGE =
  "U+0900-097F, U+1CD0-1CF6, U+1CF8-1CF9, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FB";

/**
 * Overrides measured against Arial with the same average-width sample Next uses,
 * so the fallback line box matches the heading face (font-display: swap).
 */
const FALLBACK = {
  Fredoka: { size: "102.70%", ascent: "94.84%", descent: "22.98%", gap: "0.00%" },
  "Baloo 2": { size: "98.70%", ascent: "109.22%", descent: "53.09%", gap: "0.00%" },
  "M PLUS Rounded 1c": { size: "108.31%", ascent: "99.25%", descent: "29.54%", gap: "8.31%" },
};

function copyWoff(pack, file) {
  const from = path.join("node_modules/@fontsource", pack, "files", file);
  const to = path.join(filesDir, file);
  fs.copyFileSync(from, to);
  return file;
}

function fallbackFace(family) {
  const m = FALLBACK[family];
  return `@font-face {
  font-family: "${family} Fallback";
  src: local("Arial"), local("Liberation Sans"), local("Arimo");
  size-adjust: ${m.size};
  ascent-override: ${m.ascent};
  descent-override: ${m.descent};
  line-gap-override: ${m.gap};
}
`;
}

function webFace({ family, file, range }) {
  return `@font-face {
  font-family: "${family}";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url(/fonts/files/${file}) format("woff2");
  unicode-range: ${range};
}
`;
}

let copied = 0;
const css = {};
for (const [locale, pack] of Object.entries(packs)) {
  let text = "";
  for (const weight of ["400", "700"]) {
    const source = path.join("node_modules/@fontsource", pack, `${weight}.css`);
    let sheet = fs.readFileSync(source, "utf8");
    sheet = sheet.replace(/, url\(\.\/files\/[^)]+\.woff\) format\('woff'\)/g, "");
    for (const match of sheet.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)) {
      const name = match[1];
      const to = path.join(filesDir, name);
      if (!fs.existsSync(to)) {
        fs.copyFileSync(path.join("node_modules/@fontsource", pack, "files", name), to);
        copied += 1;
      }
    }
    sheet = sheet.replaceAll("url(./files/", "url(/fonts/files/");
    text += `${sheet}\n`;
  }
  css[locale] = text;
}

const fredoka = copyWoff("fredoka", "fredoka-latin-500-normal.woff2");
copied += 1;
const latinCss = `${fallbackFace("Fredoka")}
${webFace({ family: "Fredoka", file: fredoka, range: LATIN_RANGE })}`;
fs.writeFileSync(path.join(outDir, "latin.css"), latinCss);

const balooDev = copyWoff("baloo-2", "baloo-2-devanagari-500-normal.woff2");
const balooLat = copyWoff("baloo-2", "baloo-2-latin-500-normal.woff2");
copied += 2;
css.hi += `${fallbackFace("Baloo 2")}
${webFace({ family: "Baloo 2", file: balooDev, range: DEVANAGARI_RANGE })}
${webFace({ family: "Baloo 2", file: balooLat, range: LATIN_RANGE })}`;

const jaDict = JSON.parse(
  fs.readFileSync(path.resolve("src/i18n/messages/ja.json"), "utf8"),
);
const sample = headingText(jaDict);
const subset = await subsetFont(
  fs.readFileSync(
    path.join(
      "node_modules/@fontsource/m-plus-rounded-1c/files/m-plus-rounded-1c-japanese-500-normal.woff2",
    ),
  ),
  sample,
  { targetFormat: "woff2" },
);
const headingFile = "m-plus-rounded-1c-heading-500.woff2";
fs.writeFileSync(path.join(filesDir, headingFile), subset);
css.ja += `${fallbackFace("M PLUS Rounded 1c")}
${webFace({ family: "M PLUS Rounded 1c", file: headingFile, range: unicodeRange(sample) })}`;

for (const [locale, text] of Object.entries(css)) {
  fs.writeFileSync(path.join(outDir, `${locale}.css`), text);
}

const licenses = {
  "Fredoka-OFL.txt": "fredoka",
  "Baloo2-OFL.txt": "baloo-2",
  "M-PLUS-Rounded-1c-OFL.txt": "m-plus-rounded-1c",
  "Nunito-OFL.txt": "nunito",
  "NotoSansArabic-OFL.txt": "noto-sans-arabic",
  "NotoSansDevanagari-OFL.txt": "noto-sans-devanagari",
  "NotoSansSC-OFL.txt": "noto-sans-sc",
  "NotoSansJP-OFL.txt": "noto-sans-jp",
};
for (const [name, pack] of Object.entries(licenses)) {
  fs.copyFileSync(
    path.join("node_modules/@fontsource", pack, "LICENSE"),
    path.join(licenseDir, name),
  );
}

console.log(
  `locale fonts: ${copied} woff2 files, css for latin, ${Object.keys(packs).join(", ")}; ` +
    `Japanese heading subset ${(subset.length / 1024).toFixed(1)} KiB ` +
    `from ${[...new Set(sample)].length} characters`,
);
