# Help with a translation

Quantum-Safe Switch is a free guide. Many readers have never used crypto. The words on the site should sound like a calm person talking, not like a manual.

English in `src/i18n/messages/en.ts` is the source of truth. Every other language is a machine draft. It needs a native speaker to review it.

## Fix a sentence

1. Open the file for your language:
   - Spanish: `src/i18n/messages/es.json`
   - Simplified Chinese: `src/i18n/messages/zh.json`
   - Hindi: `src/i18n/messages/hi.json`
   - Arabic: `src/i18n/messages/ar.json`
   - Portuguese (Brazil): `src/i18n/messages/pt.json`
   - French: `src/i18n/messages/fr.json`
   - Japanese: `src/i18n/messages/ja.json`
2. Find the line. The name on the left is the same in every language. For example, `banner` is the safety promise at the top of every page.
3. Change only the words on the right. Keep the quotation marks.
4. At the top of `src/i18n/messages/<language>.ts`, the file says it is a machine draft. After a native speaker has reviewed the whole file, you can say so in the pull request. Leave the note in place until that review is done.

## Add a language

1. Pick a short code, like `de` for German. Use letters only.
2. Copy `src/i18n/messages/es.json` to `src/i18n/messages/de.json`. Translate every value. Do not add or remove lines.
3. Copy `src/i18n/messages/es.ts` to `src/i18n/messages/de.ts`. Change `es` to `de` in that file. Keep the note that says the translation needs review.
4. Add the code to the `LOCALES` list in `src/i18n/locales.ts`, and fill in:
   - `htmlLang` (the language tag for the page, such as `de` or `pt-BR`)
   - `nativeName` (the language's own name, in its own script)
   - `dir` (`ltr`, or `rtl` for languages that read right to left)
   - `status: "machine-draft"`
5. Add the same language to `src/i18n/messages/index.ts`.
6. Add it to the language list in `scripts/generate-static-meta.mjs`, `public/llms.txt`, and `public/agent-spec.json`. Copy `agent-spec.json` over `public/.well-known/agent.json` so the two files stay the same.
7. Run `npm test`. It checks that your file has the same lines as English, and that the text is not empty.

## What to leave as-is

Keep these in Latin letters, even in a translated sentence:

- The name Quantum-Safe Switch
- EIP numbers, such as EIP-7702
- Addresses that start with `0x`
- The word JSON
- Names of algorithms and standards: secp256r1, WebAuthn, ES256, FIPS 203, CREATE2, and the rest like them
- The names Base, Ethereum, and Safe

Links look like `[the words people click](https://example.com)`. Translate the words. Do not change the address inside the parentheses. A link that starts with `/` is a page on this site. Leave that path as it is.

Bold text looks like `**these words**`. Keep the stars.

## How it should sound

- Short sentences.
- Everyday words. If you need a technical word, explain it.
- Calm. "Exposed does not mean broken." Nothing here is an emergency.
- Never ask the reader for a seed phrase or a private key. The safety banner must stay on every page.

On the banner, keep the English words "seed phrase" and "private key" in parentheses, next to your translation, so people recognize the scam terms.

## See your change

The site is a static export. There is no account and no cookie. A person's language choice is saved only in their browser (`localStorage`).

From the project folder:

```bash
npm test
npm run dev
```

Open the page with your language code in front, such as `http://localhost:3000/de/`.
