/**
 * Copy only the font files a non-Latin page needs into public/fonts.
 * The main stylesheet keeps Nunito. These CSS files are linked per locale,
 * so an English page never requests Chinese or Japanese font CSS.
 */
import fs from "node:fs";
import path from "node:path";

const packs = {
  ar: "noto-sans-arabic",
  hi: "noto-sans-devanagari",
  zh: "noto-sans-sc",
  ja: "noto-sans-jp",
};

const outDir = path.resolve("public/fonts");
const filesDir = path.join(outDir, "files");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(filesDir, { recursive: true });

let copied = 0;
for (const [locale, pack] of Object.entries(packs)) {
  let css = "";
  for (const weight of ["400", "700"]) {
    const source = path.join("node_modules/@fontsource", pack, `${weight}.css`);
    let text = fs.readFileSync(source, "utf8");
    text = text.replace(/, url\(\.\/files\/[^)]+\.woff\) format\('woff'\)/g, "");
    for (const match of text.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)) {
      const name = match[1];
      const from = path.join("node_modules/@fontsource", pack, "files", name);
      const to = path.join(filesDir, name);
      if (!fs.existsSync(to)) {
        fs.copyFileSync(from, to);
        copied += 1;
      }
    }
    text = text.replaceAll("url(./files/", "url(/fonts/files/");
    css += `${text}\n`;
  }
  fs.writeFileSync(path.join(outDir, `${locale}.css`), css);
}

console.log(`locale fonts: ${copied} woff2 files, css for ${Object.keys(packs).join(", ")}`);
