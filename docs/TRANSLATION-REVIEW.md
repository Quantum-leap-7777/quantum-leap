# Translation review (machine drafts vs English)

**Scope:** `es`, `zh` (Simplified), `hi`, `ar` (RTL), `pt` (Brazil), `fr`, `ja` against English in `src/i18n/messages/en.ts`.  
Every non-English locale is still **machine-drafted, pending native review** (`src/i18n/messages/<locale>.ts` header and `LOCALE_META.status`). Do not deploy.

The passkey FAQ and safety-page notes after NIST’s 30 December 2026 timeline are also a machine draft in every non-English locale. They say passkeys usually sign with ES256 on P-256, that NIST marked P-256 as deprecated on 30 December 2026 for systems that follow its rules, that those systems should stop making new P-256 signatures after 31 December 2027, and that a passkey wallet still works today. They link the NIST timeline. They do not say that passkeys stop working on that date, and they do not say that Ethereum accounts follow this NIST schedule. For “deprecated”, Spanish uses **desaconsejado**, Portuguese uses **desaconselhada**, Hindi uses **अनुशंसित नहीं**, and Arabic uses **غير مستحسن**. Spanish and Portuguese use **deberían** and **deveriam** where English says “should”. Native reviewers should check those strings with the rest of each draft.

The Bogotá wording update after the 29 December 2026 Hegotá split is also a machine draft in every non-English locale. Everyday notes now name Bogotá and say it is aimed at around March or April 2027, with details still being finalized, and that it is not live yet. The “For the curious” notes and the organizations notes describe the split, Heze, Izar, and Bogotá, and they keep source links on the official pages. Native reviewers should check those strings with the rest of each draft. This is not native-speaker sign-off.

The Safe post-quantum note added on the FAQ, the habits page, and the organizations page is also a machine draft in every non-English locale. It says Safe Labs announced a 2027 plan on 23 December 2026, that the address, owners, and signing devices stay the same, and that nobody needs to move assets today. It does not say a Safe is protected now. Native reviewers should check that note with the rest of each draft.

The USDC payment notes added on the Field guide and the organizations page are also machine drafts in every non-English locale. The Field guide tip says dollar stablecoins such as USDC exist on several networks, including Base and Ethereum, and asks the reader to check both the network and the official issuer address before sending or receiving a payment. The organizations note names USDC as an example next to ERC-2612 and ERC-3009. Neither line promises that a payment is safe. Native reviewers should check those two strings with the rest of each draft.

The Tobyworld reference page (`/tobyworld/`) is also a machine draft in every non-English locale. It lists official Tobyworld information and links, tokenomics, and ecosystem notes. It does not display a Tobyworld asset contract address. It says the page is read-only, that Quantum leap never connects a wallet or handles trades, and that a visitor should verify any contract address directly on the official Tobyworld site. It does not promise that a token, a link, or a trade is safe. Native reviewers should check those strings with the rest of each draft.

The project name is now **Quantum leap** in every locale. It stays in that Latin spelling, the same way the old name did. The live forum address `quantum-safe-switch.discourse.group` is unchanged. The technical phrase “quantum-safe” still describes post-quantum accounts, not the project name.

**Method:** Key-parity dump of all 448 live strings; line-by-line review of the safety banner, welcome slides, five paths, results, read-aloud labels, and the no-voice note; spot-check of FAQ / About / Keep me safe. Wallet-UI terms were checked against what MetaMask, Trust Wallet, Binance, and Apple actually show in each language.

---

## Fixed (applied on `cursor/translation-review-ce23`)

Critical and should-fix items from the audit below are applied. Polish is left unless it was a one-line grammar fix after the glossary swap (article agreement on “frase”). Native reviewers should still sign off on the banner, the never-share line, and the slogan.

**Catalog after the pass:** 448 live keys, same as English. The 16 unused JSON keys (`soon.*.features[0–4]` and `intro.slides[3].body[2]`) are deleted from every locale. English never had them. Placeholders, markdown, and dates are unchanged.

### Glossary (one term per locale)

Use these words everywhere: banner, intro, paths, checker, results, curious notes. Keep the English scam labels `(seed phrase)` and `(private key)` in the banner and the matching legal / checker lines.

| Locale | Recovery words (12/24) | English meaning | Private key | English meaning |
| --- | --- | --- | --- | --- |
| es | **frase de recuperación** | recovery phrase (what Spanish wallets print) | **clave privada** | private key |
| zh | **助记词** | mnemonic / seed phrase (MetaMask, Binance, OKX) | **私钥** | private key |
| hi | **सीड फ्रेज़** | seed phrase (the label Hindi wallet screens show) | **प्राइवेट की** | private key |
| ar | **عبارة الاسترداد** | recovery phrase (Trust Wallet / Binance Arabic) | **المفتاح الخاص** | private key |
| pt | **frase de recuperação** | recovery phrase (Brazilian wallet UI) | **chave privada** | private key |
| fr | **phrase secrète de récupération** | secret recovery phrase (MetaMask French) | **clé privée** | private key |
| ja | **シードフレーズ** | seed phrase (widely understood; banner keeps `(seed phrase)`) | **秘密鍵** | private key |

Dropped alternatives (must not reappear): es *frase semilla* / *palabras de recuperación*; zh *恢复词*; hi *गुप्त शब्द* / *रिकवरी शब्द*; ar *كلمات الاسترداد*; pt *frase-semente* / *palavras de recuperação*; fr *mots de récupération*; ja *リカバリーフレーズ* / *復元用の言葉* / *復旧用の言葉* / *回復用の言葉*.

### Slogan (“Exposed does not mean broken”)

Calm rewrite: visible / known, not already unsafe or failed. No broken / disabled / damaged wording.

| Locale | New line | English back-translation |
| --- | --- | --- |
| es | Visible no significa en peligro | Visible does not mean in danger |
| zh | 能被看到，并不等于有危险 | Being visible does not mean in danger |
| hi | दिखाई देना ख़तरे में होना नहीं है | Being visible is not being in danger |
| ar | الظهور لا يعني الخطر | Visibility does not mean danger |
| pt | Visível não significa em perigo | Visible does not mean in danger |
| fr | Visible ne veut pas dire en danger | Visible does not mean in danger |
| ja | 見えていても危険ではありません | Even if it is visible, it is not dangerous |

Hindi and Arabic no longer mention the key being seen or shown. Wired through `checker.explainerExposedTitle`, `checker.reassurance`, intro slide 4, paths, FAQ, About, and curious notes.

### Safety pass (all 8 locales)

A beginner-safety reread of banner, intro, checker, results, paths, FAQ, and legal lines. Looked for copy that could be read as “it is OK to share recovery words or a private key,” “your funds are broken or lost,” or “this site holds funds / asks for secrets.”

**Changed**

| Locale | Key | Before | After | Back-translation |
| --- | --- | --- | --- | --- |
| hi | slogan (14 keys) | चाबी दिखना ख़तरे का मतलब नहीं | दिखाई देना ख़तरे में होना नहीं है | Being visible is not being in danger |
| ar | slogan (14 keys) | ظهور المفتاح لا يعني الخطر | الظهور لا يعني الخطر | Visibility does not mean danger |
| zh | `faq.sections[3].blocks[4].text` | …用过的钱包都是这样。**没有坏。** | …用过的钱包都是这样。**没有危险。** | …That is normal for a used wallet. Nothing is in danger. |
| en | `checker.resultBody.exposed-eoa` | Nothing is broken, and there is no rush. | Nothing is in danger, and there is no rush. | (English source) |
| en | `mini.steps[0].body` | Seeing the key does not mean the wallet is broken. | Seeing the key does not mean the wallet is in danger. | (English source) |
| en | `faq.sections[3].blocks[4].text` | Nothing is broken. | Nothing is in danger. | (English source) |
| en | `faq.sections[3].blocks[10].text` | Nothing is broken, and there is no rush. | Nothing is in danger, and there is no rush. | (English source) |

English slogan stays **Exposed does not mean broken** (source phrase). Body lines that a beginner could read as “the wallet/funds are broken” now say **in danger**, matching es/pt/fr.

**Checked, no change:** never-share lines; banners and legal “we never ask / we never hold funds”; paste-a-**public**-address prompts; “That is okay” after a *public* key being visible (not recovery words). Native-review flags left on.

### Other should-fix items in this pass

- **es:** banner “nunca tenemos tu dinero”; checker / safety / footer English parentheses; skip labels both **Saltar**.
- **zh:** 助记词 everywhere; checker “向你要” + English parentheses; intro uses **Ethereum**, not 以太坊.
- **hi:** सीड फ्रेज़ / प्राइवेट की; FAQ vs QA nav labels; play button आप register; intro progress “में से”; sentMany has a subject; “छुआ” → इस्तेमाल.
- **ar:** ولا on the banner; المفتاح الخاص; مثال علني; كود العقد; الكم → الحواسيب الكمومية; picker “قيد الإعداد”.
- **pt:** checker English parentheses; Ethereum stays masculine; intro progress **Tela**.
- **fr:** *vous* on the play button; **guide de sécurité**; banner parentheses on the legal line; no doubled “récupération”.
- **ja:** banner verb **入力を求める**; ウォレット not 財布; 安全ガイド; safety page English parentheses; used-wallet result no longer says 壊れて.

The original audit follows, so native reviewers can see what was flagged. Treat the glossary and slogan tables above as the current source of truth.

---

**Catalog health (all seven locales):**

- Same live keys as English. Placeholders `{description}`, `{n}`, `{current}`, `{total}` are intact. Markdown links and `**bold**` are intact. Dates `2009`, `2021`, `2024`, December 2026, and 17 December 2026 match English. The unused `paths.coming` timeline and the unused email-form labels are deleted.
- Sixteen JSON keys that were dead (`soon.*.features[0–4]` and `intro.slides[3].body[2]`) have been **deleted**.
- `zh` is Simplified (`htmlLang: zh-Hans`, Noto Sans SC). Traditional Chinese is not shipped; the picker already says it is planned; browsers set to zh-TW / zh-HK / zh-Hant stay on English. That is correct.

**How to read priorities**

- **Critical:** a beginner could misread a safety promise, or a real wallet’s own words are missing, so a scam page that uses the usual term might not match the warning.
- **Should fix:** meaning drift, scare words, leftover English, or the same idea said three different ways on one visit.
- **Polish:** stiff machine tone, unused keys.

Suggested rewrites are starting points for a native speaker, not final copy.

---

## Cross-cutting (every locale)

| Priority | Key / file | Current | Suggested | Why |
| --- | --- | --- | --- | --- |
| Should fix | `soon.doItMyself.features[*]`, `soon.bring.features[*]`, `soon.org.features[*]` | Five translated bullets per path | Delete the keys | English no longer has `features`; these never render. |
| Should fix | `intro.slides[3].body[2]` | Duplicate of “exposed does not mean broken” | Delete the key | English slide 4 has two sentences only; this third line is unused. |

**Read-aloud:** Play / pause / no-voice strings exist in every locale. Arabic `dir=rtl` is stamped on `<html>` and intro swipe/arrow keys reverse. Address input is forced `dir="ltr"`. Noto Sans Arabic / SC / JP / Devanagari are wired. No leftover English in `read.noVoice` or `read.noVoiceHint`.

---

## Spanish (`es`) — readiness: **close, needs a native pass on the slogan and wallet words**

Banner promise is clear. `frase semilla` is understood, but MetaMask/Coinbase Spanish say **frase de recuperación** (or **frase secreta de recuperación**). The slogan **Expuesto no significa roto** is a calque: “roto” sounds like the wallet is physically broken.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | Nunca te pediremos tu frase semilla (seed phrase) ni tu clave privada (private key), y nunca guardamos tus fondos. | Nunca te pediremos tu frase de recuperación (seed phrase) ni tu clave privada (private key), y nunca tenemos tu dinero. | Use the words Spanish wallets actually show; keep the English scam terms in parentheses. |
| `intro.slides[2].body[1]` / `qa.promises[2]` | Nunca compartas tus **palabras de recuperación** | Nunca compartas tu **frase de recuperación** | “Palabras de recuperación” is not what wallets print; a reader may not connect it to the 12/24 words. |
| `checker.explainerExposedTitle` (and every “Expuesto no significa roto”) | Expuesto no significa roto | Que se vea la clave no significa que esté en peligro | “Roto” is scary and easy to misread as “the wallet is broken.” |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `safety.sections[0].blocks[0].text` | Tu frase semilla (las 12 o 24 palabras) y tu clave privada | Tu frase de recuperación (seed phrase: las 12 o 24 palabras) y tu clave privada (private key) | Safety page should repeat the English scam terms, not only the banner. |
| `checker.intro` | …Nunca pedimos una frase semilla ni una clave privada. | …Nunca pedimos una frase de recuperación (seed phrase) ni una clave privada (private key). | Same promise as the banner, with the same words. |
| `footer.legal`, `about.sections[4].blocks[0].text` | …frase semilla ni tu clave privada… | Match the banner wording, including the English parentheses | The legal line must not be a weaker, less scannable version of the promise. |
| `safety.sections[2].blocks[0].text` vs `blocks[1].text` | clave de acceso / llave de acceso | Pick **passkey** in parentheses, one Spanish term (llave de acceso *or* clave de acceso) | Same object, two names, plus “claves de acceso” again in `soon.org`. |
| `intro.skip` vs `mini.skip` | Omitir / Saltar | Use **Saltar** in both | Two skip labels on one first visit. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `brand.phase` | Versión temprana | Versión inicial | Calque of “Early version.” |
| `read.play` | Léeme esto | Léeme esta página | Slightly more natural for a button. |

Register is friendly *tú*, short sentences, Latin American *computadora* / *billetera*. Good beginner tone once the slogan and recovery-phrase term are unified.

---

## Simplified Chinese (`zh`) — readiness: **usable draft; slogan and 助记词/恢复词 split need a native pass**

Copy is Simplified (简体). `htmlLang` is `zh-Hans`. Traditional (繁體) is future work; `picker.traditional` already says so. Do not map zh-TW/HK onto this file.

**助记词** is the word real wallets use (MetaMask, Binance, OKX). **恢复词** is also used, but mixing the two on one visit makes the “never share” line look like a different secret.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | 我们永远不会向你要助记词（seed phrase）或私钥（private key），也从不替你保管资金。 | Keep this. It is the right wallet wording. | Banner is already the term wallets use. |
| `intro.slides[2].body[1]` | 钱包里的秘密钥匙证明哪些是你的。不要把**恢复词**告诉别人。 | 钱包的私钥证明哪些是你的。不要把**助记词**（那 12 或 24 个词）告诉任何人。 | “恢复词” plus “秘密钥匙” does not match the banner; a reader may think there are two different secrets. |
| `qa.promises[2]` | 不要把恢复词告诉任何人… | 不要把助记词告诉任何人，这里不行，别处也不行。 | Same as English “never share your recovery words,” using the wallet term. |
| `checker.explainerExposedTitle` (all 已经暴露并不代表已经坏了) | 已经暴露并不代表已经坏了 | 公钥能被看到，并不等于钱包被盗，也不等于现在就能被打开 | “坏了” sounds like the wallet is already broken. That fights the calm English line. |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `qa.promises[1]` | …恢复词、助记词（seed phrase）或私钥… | …助记词（seed phrase）或私钥（private key）… | Listing 恢复词 *and* 助记词 looks like two items. English lists recovery words / seed phrase / private key as one cluster. |
| `paths.cards.bring.tagline` and all `soon.bring` / `soon.doItMyself` recovery-word lines | 恢复词 | 助记词 | One term across paths, results, and the welcome. |
| `intro.slides[3].body[1]` | 以太坊和 Base 正在计划升级 | Ethereum 和 Base 正在计划升级 | Everywhere else keeps the Latin name `Ethereum`; this slide alone switches to 以太坊. |
| `checker.intro` | 我们从不索要助记词或私钥。 | 我们从不向你要助记词（seed phrase）或私钥（private key）。 | “索要” is stiffer than the rest of the site; add the English scam terms. |
| `mini.steps[0].body` | 看见公钥，并不代表钱包坏了。 | 看见公钥，并不代表钱包出了问题，更不等于被盗。 | Same scare-word as the slogan. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `read.curiousLead` | 想多了解的人： | 想多了解一点： | Slightly less stiff. |
| `soon.doItMyself.sections[3].blocks[0].text` | 正经的人不会… | 靠谱的人不会… | “正经” is a bit lecturing; the Keep-me-safe page already uses 靠谱. |

Tone is plain 你, short sentences, good beginner register once 助记词 and the slogan are locked.

---

## Hindi (`hi`) — readiness: **not launch-ready without a native reviewer**

The banner uses **गुप्त शब्द** for seed phrase. That is not what Hindi wallet screens say. They show **सीड फ्रेज़**, **सीक्रेट रिकवरी फ्रेज़**, or **पुनर्प्राप्ति वाक्यांश**. A scam that asks for a “सीड फ्रेज़” will not match this banner. Grammar on **रिकवरी शब्द** is off (English stem + Hindi noun, wrong agreement). **टूटा** for “broken” sounds like the wallet is smashed.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | हम आपसे कभी आपके गुप्त शब्द (seed phrase) या निजी चाबी (private key) नहीं माँगेंगे। आपके पैसे भी हम कभी अपने पास नहीं रखते। | हम आपसे कभी आपका सीड फ्रेज़ (seed phrase / रिकवरी शब्द) या प्राइवेट की (private key) नहीं माँगेंगे। आपके पैसे हम अपने पास नहीं रखते। | Use the labels Hindi wallets actually print. “गुप्त शब्द” is too vague (any secret words). |
| `checker.intro` | …हम कभी भी **सीड फ्रेज़** या **निजी कुंजी** नहीं माँगते। | Match the banner: सीड फ्रेज़ (seed phrase) और प्राइवेट की (private key) | Same page as the banner, three different terms (गुप्त शब्द / सीड फ्रेज़ / निजी चाबी / निजी कुंजी). |
| `intro.slides[2].body[1]` | …अपनी रिकवरी शब्द कभी न दें। | अपना सीड फ्रेज़ (रिकवरी शब्द) किसी को न दें। | Grammar is wrong (*अपनी रिकवरी शब्द*), and it does not match the banner. |
| `qa.promises[2]` | अपने रिकवरी शब्द किसी को न बताएँ… | अपना सीड फ्रेज़ किसी को न बताएँ, न यहाँ, न कहीं और। | The never-share line must use the same words as the banner. |
| `checker.explainerExposedTitle` | चाबी दिखने का यह मतलब नहीं कि वॉलेट टूटा है | चाबी दिखना यह नहीं कहता कि वॉलेट ख़तरे में है, या कि पैसे चले गए | “टूटा” is scary and physical. |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `home.lead` | …जिन्होंने क्रिप्टो कभी नहीं **छुआ**… | …जिन्होंने क्रिप्टो कभी इस्तेमाल नहीं किया… | “छुआ” (touched) is slangy for this audience. |
| `safety.sections[2].blocks[0].text` | अधिक समझदार **बटुआ** … स्मार्ट **बटुए** | स्मार्ट वॉलेट | Mixes Sanskrit *बटुआ* with loanword *वॉलेट* on the same page (`samples.exposed` also uses बटुआ). |
| `nav.faq` vs `nav.qa` | सवाल-जवाब / (QA also questions) | FAQ: अक्सर पूछे जाने वाले सवाल; QA: सवाल और जवाब | Both nav items currently collapse into “questions.” |
| `read.play` | यह मुझे पढ़कर सुनाओ | इसे पढ़कर सुनाएँ | Imperative *सुनाओ* is very familiar; the rest of the site uses आप. |
| `intro.progress` | स्लाइड {current} / {total} | स्लाइड {current} में से {total} | Leftover slash; “स्लाइड” is leftover English (same as ja/pt). |
| `checker.sentMany` | {n} लेन-देन भेजे हैं। | इस पते ने {n} लेन-देन भेजे हैं। | Missing subject; easy to misread. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `read.curiousLead` | जिज्ञासु लोगों के लिए: | जानने वालों के लिए: | “जिज्ञासु” is textbook-stiff. |

---

## Arabic (`ar`) — readiness: **not launch-ready; first native pass should be banner + results**

RTL plumbing is in place (`dir="rtl"`, reversed intro keys, LTR address field, Noto Sans Arabic). Dual forms on the “sit together” path (`يساعدانك`, `اعملا`) are a good sign.

**Critical meaning problem:** “Exposed does not mean broken” is rendered **ظهور المفتاح لا يعني أن المحفظة معطّلة**. *معطّلة* means disabled / out of service. A used-wallet result then reads as “your wallet is not disabled,” which is not the English promise and can sound like a status warning.

**Wallet terms:** **عبارة الاسترداد** is what Trust Wallet / Binance Arabic use. Keep it. **المفتاح الخاص** is the usual private-key term; the draft often says **المفتاح السري**, which can be confused with the seed.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | لن نطلب منك أبداً عبارة الاسترداد (seed phrase) أو المفتاح السري (private key). ولا نحتفظ بأموالك أبداً. | لن نطلب منك أبداً عبارة الاسترداد (seed phrase) ولا المفتاح الخاص (private key)، ولن نحتفظ بأموالك. | Keep عبارة الاسترداد; switch private key to المفتاح الخاص, the wallet UI term. |
| `checker.intro` | …أو المفتاح **الخاص** (private key). | Keep المفتاح الخاص here; make the banner match it | Banner and checker already disagree (سري vs خاص) on one screen. |
| `checker.explainerExposedTitle` (all معطّلة lines, including `checker.resultBody.exposed-eoa`) | ظهور المفتاح لا يعني أن المحفظة معطّلة / لا شيء معطّل | ظهور المفتاح لا يعني أن المحفظة مخترقة، ولا يعني أن أموالك في خطر | “Disabled” is the wrong idea; this is the used-wallet result, so it is safety-critical. |
| `qa.promises[2]` / `intro.slides[2].body[1]` | لا تشارك **كلمات الاسترداد** | لا تشارك **عبارة الاسترداد** (الكلمات الاثنتي عشرة أو الأربع والعشرين) | Two names for the same secret (عبارة vs كلمات). Scammers will use one of them. |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `checker.sentMany` | أرسل {n} معاملة. | أرسل {n} معاملات. (or a number-aware sentence) | Arabic needs dual / 3–10 / 11+ agreement; singular معاملة is wrong for most `{n}`. |
| `checker.sampleNote` | مثال **عام** | مثال **علني** | عام means “general” as easily as “public.” |
| `checker.chainContractDetail` | يوجد **رمز** عقد | يوجد **كود** العقد / شفرة العقد | رمز is also “emoji / symbol.” |
| `keep.sections[4].blocks[0].text` | آمنة من **الكم** | آمنة من الحواسيب الكمومية | الكم is clipped; looks like a leftover. |
| `intro.slides[3].body[1]` | **إيثيريوم** وBase | Ethereum وBase | One slide localizes the name; the rest of the site keeps Ethereum. |
| `picker.traditional` | الصينية التقليدية **مخططة**. | الصينية التقليدية قيد الإعداد. | مخططة is stiff / unclear. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| Default masculine (`أبقِني آمناً`, `كن لطيفاً`) | masculine | Native reviewer should decide on gender-neutral phrasing | Expected in Arabic UI; not a blocker if the safety lines are fixed. |

Launch checklist already says to start native review with Arabic. This report agrees: banner + used-wallet result first.

---

## Portuguese, Brazil (`pt`) — readiness: **close; swap the seed-phrase term and the slogan**

Tone is good Brazilian Portuguese (*você*, *a gente*). **frase-semente** is a calque. MetaMask PT-BR uses **frase secreta de recuperação**; other apps use **frase de recuperação**. **Exposto não significa quebrado** has the same scare-calque as Spanish.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | Nunca vamos pedir sua frase-semente (seed phrase) nem sua chave privada (private key), e o seu dinheiro não fica com a gente. | Nunca vamos pedir sua frase de recuperação (seed phrase) nem sua chave privada (private key), e o seu dinheiro não fica com a gente. | “Frase-semente” is not on wallet screens; keep the informal “não fica com a gente,” it is clear. |
| `intro.slides[2].body[1]` / `qa.promises[2]` | Nunca compartilhe suas **palavras de recuperação** | Nunca compartilhe sua **frase de recuperação** | Same split as Spanish: “palavras” vs the phrase wallets show. |
| `checker.explainerExposedTitle` | Exposto não significa quebrado | Ver a chave não quer dizer que a carteira foi invadida | “Quebrado” sounds like the wallet is wrecked. |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `checker.resultBody.fresh` | …uma transação **na Ethereum** nem na Base | …no Ethereum nem na Base | Gender slips to feminine once; the rest of the file uses *o Ethereum*. |
| `faq.sections[3].blocks[6].text` | guia de contas **da Ethereum** | do Ethereum | Same gender slip. |
| `intro.progress` | **Slide** {current} de {total} | Tela {current} de {total} | Leftover English. |
| `footer.legal` | already has (seed phrase) / (private key) | Keep; make `checker.intro` match | Checker omits the English parentheticals. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `home.title` | …Seu dinheiro fica onde está. | Veja se a chave de uma carteira já apareceu. Nada se move. | Slightly punchier than English “Nothing moves,” but still fine; optional. |
| `read.play` | Leia isto para mim | Ler em voz alta | Button-shaped alternative; current is acceptable. |

---

## French (`fr`) — readiness: **close; fix tu/vous, the slogan, and the safety-guide name**

**phrase secrète** is what MetaMask French shows (often **phrase secrète de récupération**). That part of the banner is in good shape. **Exposé ne veut pas dire cassé** is the same broken-wallet calque. The site is *vous* everywhere except the read-aloud play button.

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | Nous ne vous demanderons jamais votre phrase secrète (seed phrase) ni votre clé privée (private key), et nous ne gardons jamais vos fonds. | …phrase secrète de récupération (seed phrase) ni votre clé privée (private key), et nous ne détenons jamais vos fonds. | “Phrase secrète” is OK; adding “de récupération” matches wallet screens. “Garder” can mean “look after.” |
| `checker.intro` | …une **phrase de récupération** ni une clé privée. | …votre phrase secrète (seed phrase) ni votre clé privée (private key). | Banner and checker already use two names for the same secret. |
| `checker.explainerExposedTitle` | Exposé ne veut pas dire cassé | Voir la clé ne veut pas dire que le portefeuille est en danger | “Cassé” is scary and physical. |
| `qa.promises[2]` | Ne partagez jamais vos **mots de récupération** | Ne partagez jamais votre **phrase secrète de récupération** | Third synonym (mots / phrase secrète / phrase de récupération). |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `read.play` | **Lis**-moi ceci | Lisez-moi ceci / Lire cette page | Only *tu* on the site. |
| `nav.safety` and most safety links | Guide de **prudence** | Guide de **sécurité** | `checker.reassurance` and the org path already say “guide de sécurité.” Two names for one page. |
| `footer.legal` | omits (seed phrase) / (private key) | Copy the banner parentheses | Weaker than the banner. |
| `meta.siteDescription` | comptes **adaptés au quantique** | comptes résistants aux ordinateurs quantiques | “Adapté au quantique” is machine-stiff and repeats across the file. |
| `brand.phase` | Version précoce | Première version | Calque of “Early.” |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `nav.faq` / `faq.metaTitle` | FAQ | Questions fréquentes | Allowed to stay; French readers know FAQ. |

---

## Japanese (`ja`) — readiness: **not launch-ready; first native pass should be banner + used-wallet result**

Launch checklist already flags Japanese with Arabic. The draft is over-simplified in places (*やさしい言葉*, *財布*) and then switches to です/ます. Four different labels for the same 12/24 words appear on one visit.

**Wallet terms:** MetaMask Japanese uses **シークレットリカバリーフレーズ**. **シードフレーズ** is widely understood and is fine on the banner with `(seed phrase)`. **秘密鍵** is the right private-key word.

**聞く** on the banner can be read as “hear / listen to,” not “ask for.”

### Critical

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `banner` | シードフレーズ（seed phrase）や秘密鍵（private key）を**聞く**ことは、決してありません。あなたのお金を預かることもありません。 | シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。あなたのお金を預かることもありません。 | “聞く” is ambiguous (hear vs ask). The promise must be impossible to misread. |
| `checker.intro` | …**リカバリーフレーズ**や秘密鍵は、決して聞きません。 | …シードフレーズ（seed phrase）や秘密鍵（private key）の入力は求めません。 | Banner says シードフレーズ; checker says リカバリーフレーズ. |
| `qa.promises[2]` | **復元用の言葉**は、ここでも、どこでも、だれにも渡さないでください。 | シードフレーズ（復元用の12語または24語）は、だれにも渡さないでください。 | Fourth label (復元用). Scam DMs will not use this phrasing. |
| `intro.slides[2].body[1]` | **復旧用の言葉**は誰にも渡さないでください。 | シードフレーズはだれにも渡さないでください。 | Fifth label (復旧用). Welcome slide must match the banner. |
| `paths.cards.bring.tagline` / `soon.bring.*` | **回復用の言葉** | シードフレーズ | Sixth label (回復用). |
| `checker.explainerExposedTitle` | 見えていても、壊れているわけではありません | 鍵が見えても、壊れているわけでも、盗まれているわけでもありません | “壊れている” is closer than Arabic *معطّلة*, but still sounds like a broken object. Native reviewer should soften. |
| `checker.resultBody.exposed-eoa` | …壊れてはいません。急がなくて大丈夫です。 | …普段どおりです。今日、急ぐ必要はありません。 | This is the used-wallet result; “not broken” can still scare. |

### Should fix

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `samples.exposed.label` | 使ったことのある**財布** | 使ったことのあるウォレット | 財布 is a physical purse. |
| `safety.sections[2].blocks[0].text` | より賢い**財布** | スマートウォレット | Same mix. |
| `nav.safety` vs `checker.reassurance` | 安全の**案内** / 安全**ガイド** | Pick one (安全ガイド) | Two names for the same page. |
| `review` | 子どものころから日本語を使う人が確認しています | 日本語を母語とする人が確認しています | Over-literal “native speaker.” |
| `safety.sections[0].blocks[0].text` | シードフレーズ（12語または24語）と秘密鍵 | シードフレーズ（seed phrase、12語または24語）と秘密鍵（private key） | English scam terms missing on the safety page. |
| `mini.of` | ／全 | ／ | Incomplete “Step X of Y”; native reviewer should reshape the progress label. |

### Polish

| Key | Current | Suggested | Why |
| --- | --- | --- | --- |
| `walk.title` | 順番に教えてください | 順を追って案内します | Sounds like the *user* is asking to be taught. |
| `brand.phase` | 初期版 | まだ早い版です / 公開前の版 | Stiff. |

Register swings between picture-book (*やさしい*, *とばす*) and です/ます. A native pass should pick one adult-but-plain voice.

---

## Read-aloud and no-voice (all locales)

These are in good shape. No English leftovers in the no-voice note.

| Locale | `read.play` | `read.noVoice` | Notes |
| --- | --- | --- | --- |
| es | Léeme esto | Tu dispositivo todavía no tiene una voz para este idioma. | Fine. |
| zh | 读给我听 | 你的设备还没有这个语言的语音。 | Fine; voice matching is `zh-CN` / Hans only (Traditional voices skipped). |
| hi | यह मुझे पढ़कर सुनाओ | आपके डिवाइस में अभी इस भाषा की आवाज़ नहीं है। | Play button is too familiar (तू); rest is आप. |
| ar | اقرأ هذا لي | جهازك ليس فيه صوت لهذه اللغة بعد. | Fine; RTL. |
| pt | Leia isto para mim | Seu aparelho ainda não tem uma voz para este idioma. | Fine. |
| fr | Lis-moi ceci | Votre appareil n'a pas encore de voix pour cette langue. | Play is *tu*; rest is *vous*. |
| ja | 読んで聞かせて | この言語の音声が、この端末にはまだありません。 | Fine. |

`read.noVoiceHint` correctly tells people to add the language in device speech settings and reload. Placeholders in `intro.progress` are intact (`{current}` `{total}`).

---

## Overall readiness

| Locale | Rating | Native reviewer before launch? |
| --- | --- | --- |
| **ar** | Not ready | **Yes — first.** Slogan reads as “wallet is not disabled.” Private-key term splits. |
| **ja** | Not ready | **Yes — joint first with ar.** Banner verb 聞く; six labels for recovery words; 財布. |
| **hi** | Not ready | **Yes — immediately after ar/ja.** Banner term गुप्त शब्द is not a wallet label; slogan uses टूटा. |
| **zh** | Draft OK for internal QA | **Yes, before public launch.** Simplified is correct. Lock 助记词 and rewrite 坏了. Traditional is future work. |
| **es** | Close | **Yes, shorter pass.** Unify frase de recuperación; rewrite “roto.” |
| **pt** | Close | **Yes, shorter pass.** Unify frase de recuperação; rewrite “quebrado.” |
| **fr** | Close | **Yes, shorter pass.** Unify phrase secrète de récupération; *tu/vous*; guide de sécurité. |

**Launch order for humans** (same as `docs/LAUNCH-CHECKLIST.md`, confirmed by this review): Arabic and Japanese first (banner + used-wallet result, then the rest), then Hindi, then Spanish, Simplified Chinese, Portuguese (Brazil), French.

**Do not ship** any locale as “reviewed” until a native speaker has signed off on:

1. The banner (`banner`)
2. “Never share your recovery words” (`intro.slides[2].body[1]`, `qa.promises[2]`)
3. “Exposed does not mean broken” on the used-wallet result (`checker.resultBody.exposed-eoa`, `checker.explainerExposedTitle`, `checker.reassurance`)

English remains the source of truth. After a native pass, keep the machine-draft note at the top of `src/i18n/messages/<locale>.ts` until that pass is done, as `CONTRIBUTING-TRANSLATIONS.md` says.

---

## Arabic native-speaker sheet

This sheet is for a future Arabic native speaker. An automated pass prepared the Arabic draft. That pass is **not** native-speaker sign-off. Arabic stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Arabic as reviewed.

The older Arabic table above is the earlier audit. On current `main`, the banner, **عبارة الاسترداد**, **المفتاح الخاص**, and **الظهور لا يعني الخطر** were already in place. Check the lines below first, against the English source.

| Check first | English | Arabic now |
| --- | --- | --- |
| Safety banner | We will never ask for your seed phrase or private key, and we never hold your funds. | لن نطلب منك أبداً عبارة الاسترداد (seed phrase) ولا المفتاح الخاص (private key)، ولن نحتفظ بأموالك. |
| Never share, welcome | **Never share your recovery words.** | **لا تشارك عبارة الاسترداد أبداً.** |
| Never share, community | **Never share your recovery words with anyone, here or anywhere.** | **لا تشارك عبارة الاسترداد مع أحد، لا هنا ولا في أي مكان.** |
| Used-wallet slogan | Exposed does not mean broken. | الظهور لا يعني الخطر. |
| Used-wallet result | This address has already sent a transaction, so its public key is visible. That is normal for a wallet that has been used. Nothing is in danger, and there is no rush. | أرسل هذا العنوان معاملة من قبل. لذلك مفتاحه العام ظاهر. هذا طبيعي لمحفظة استُخدمت. لا خطر في ذلك. ولا داعي للاستعجال. |
| Used-wallet reassurance | **Exposed does not mean broken.** No computer that exists today can take funds from a visible key, and no action is needed today. | **الظهور لا يعني الخطر.** لا يستطيع أي حاسوب موجود اليوم أخذ الأموال من مفتاح ظاهر، ولا حاجة إلى فعل شيء اليوم. |

Please also decide, without changing the safety meaning:

- Whether masculine address such as **كن لطيفاً** and **لست متأكداً** should stay.
- Whether **أرسل معاملات عددها {n}** is clear for every count.
- Whether later help lines that say **الكلمات** still clearly mean the recovery phrase.
- The visitor notice. Chad asked to remove the Arabic line that said native speakers are reviewing the translation. The whole Arabic notice is off the pages, including the help link, because the link alone would not read as a notice. The other languages still show their own notices. Arabic stays a machine draft in the source file and in the locale status. This is not native-speaker sign-off.

## Japanese native-speaker sheet

This sheet is for a future Japanese native speaker. An automated pass prepared the Japanese draft. That pass is **not** native-speaker sign-off. Japanese stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Japanese as reviewed.

The older Japanese table above is the earlier audit. On current `main`, the banner, **シードフレーズ**, **秘密鍵**, and **見えていても危険ではありません** were already in place. Check the lines below first, against the English source.

| Check first | English | Japanese now |
| --- | --- | --- |
| Safety banner | We will never ask for your seed phrase or private key, and we never hold your funds. | シードフレーズ（seed phrase）や秘密鍵（private key）の入力を求めることはありません。あなたのお金を預かることもありません。 |
| Never share, welcome | **Never share your recovery words.** | **シードフレーズはだれにも渡さないでください。** |
| Never share, community | **Never share your recovery words with anyone, here or anywhere.** | **シードフレーズは、ここでも、どこでも、だれにも渡さないでください。** |
| Used-wallet slogan | Exposed does not mean broken. | 見えていても危険ではありません。 |
| Used-wallet result | This address has already sent a transaction, so its public key is visible. That is normal for a wallet that has been used. Nothing is in danger, and there is no rush. | このアドレスは、すでに送金しています。だから、公開鍵が見えています。使ったことがあるウォレットでは、ふつうのことです。危険なことはありません。急ぐ必要はありません。 |
| Used-wallet reassurance | **Exposed does not mean broken.** No computer that exists today can take funds from a visible key, and no action is needed today. | **見えていても危険ではありません。** 今あるコンピューターでは、見える鍵から資金を取ることはできません。今日なにかをする必要はありません。 |

Please also decide, without changing the safety meaning:

- The unused example now says **だれも動かせない、公開のアドレスです。ここから送金したことはありません。** Everyday readers should not need the technical word バーンアドレス. The English meaning stays: a public burn address that has not sent a transaction.
- The working-group lines use the counter **団体**: **創設メンバー 33 団体**. The members are projects, and the lines read naturally with that counter.
- Whether later lines that still say **言葉** for an ordinary message, not a recovery phrase, should stay.
- The visitor notice. Chad asked to remove the Japanese line that said native speakers are reviewing the translation. The whole Japanese notice is off the pages, including the help link, because the link alone would not read as a notice. The French notice is off the pages too, the same way. Japanese stays a machine draft in the source file and in the locale status. This is not native-speaker sign-off.

## Spanish review sheet

This sheet is for a future Spanish native speaker. An automated pass prepared the Spanish draft. That pass is **not** native-speaker sign-off. Spanish stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Spanish as reviewed.

The visitor notice is off the Spanish pages, including the help link, the same way it is off the Arabic and Japanese pages. The hidden review string keeps the help link and does not say that native speakers are reviewing the translation, and it does not call the page a machine draft. Spanish stays a machine draft in the source file and in the locale status.

The banner still says **nunca tenemos tu dinero**, the everyday wording chosen in the earlier Spanish pass. Recovery words stay **frase de recuperación**, and the private key stays **clave privada**. The slogan stays **Visible no significa en peligro**.

Please also decide, without changing the safety meaning:

- The unused example now says **Una dirección pública que nadie puede gastar. No ha enviado una transacción.** Everyday readers should not need the technical idea of a burn address. The English meaning stays: a public burn address that has not sent a transaction.
- Whether **Quién gasta** is clear enough for the signature label that English calls Spender.

## Simplified Chinese review sheet

This sheet is for a future Simplified Chinese native speaker. An automated pass prepared the Chinese draft. That pass is **not** native-speaker sign-off. Chinese stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Chinese as reviewed.

The visitor notice is off the Chinese pages, including the help link, the same way it is off the Arabic, Japanese, and Spanish pages. The hidden review string keeps the help link and does not say that native speakers are reviewing the translation, and it does not call the page a machine draft. Chinese stays a machine draft in the source file and in the locale status.

The banner still says **我们永远不会向你要助记词（seed phrase）或私钥（private key），也从不替你保管资金。** Recovery words stay **助记词**, and the private key stays **私钥**. The slogan stays **能被看到，并不等于有危险。** The network name stays **Ethereum**, matching the rest of the Chinese pages.

Please also decide, without changing the safety meaning:

- The unused example now says **一个谁也花不了的公开地址。还没有发送过交易。** Everyday readers should not need the technical idea of a burn address. The English meaning stays: a public burn address that has not sent a transaction.
- The welcome captions now use the page names **检查链接** and **真的是他们吗？**, and the same slogan as the rest of the site.
- Whether **花费方** is clear enough for the signature label that English calls Spender.

## Hindi review sheet

This sheet is for a future Hindi native speaker. An automated pass prepared the Hindi draft. That pass is **not** native-speaker sign-off. Hindi stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Hindi as reviewed.

The visitor notice is off the Hindi pages, including the help link, the same way it is off the Arabic, Japanese, Spanish, and Chinese pages. The hidden review string keeps the help link and does not say that native speakers are reviewing the translation, and it does not call the page a machine draft. Hindi stays a machine draft in the source file and in the locale status.

The banner still says **हम आपसे कभी आपका सीड फ्रेज़ (seed phrase) या आपकी प्राइवेट की (private key) नहीं माँगेंगे। आपके पैसे हम अपने पास नहीं रखते।** Recovery words stay **सीड फ्रेज़**, and the private key stays **प्राइवेट की**. The slogan stays **दिखाई देना ख़तरे में होना नहीं है।** The network name stays **Ethereum**, matching the rest of the Hindi pages.

Please also decide, without changing the safety meaning:

- The unused example already says **एक सार्वजनिक पता, जिससे कोई लेन-देन नहीं भेजा गया।** Everyday readers should not need the technical idea of a burn address. The English meaning stays: a public burn address that has not sent a transaction.
- The welcome captions now use the page names **लिंक जाँचें** and **क्या यह सच में वे हैं?**, and the same slogan as the rest of the site.
- The path cards now say **मैं खुद करूँ।**, matching the page title, and **मैं एक संगठन चलाता हूँ।**, the everyday way to say “I run an organization.” The second line uses a masculine verb. A native speaker should decide whether that first-person line should stay.
- The walk-through card and the walk-through page heading now both say **मुझे समझाकर चलाएँ।**, matching the English pattern where both say “Walk me through it.”
- Quoted phrases now use **“ ”**, the same curly quotes already used elsewhere in the Hindi pages, instead of French guillemets.
- Whether **Spender** still needs a Hindi label on the signature checker.

## Portuguese (Brazil) review sheet

This sheet is for a future Brazilian Portuguese native speaker. An automated pass prepared the Portuguese draft. That pass is **not** native-speaker sign-off. Portuguese stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat Portuguese as reviewed.

The visitor notice is off the Portuguese pages, including the help link, the same way it is off the Arabic, Japanese, Spanish, Chinese, and Hindi pages. The hidden review string keeps the help link and does not say that native speakers are reviewing the translation, and it does not call the page a machine draft. Portuguese stays a machine draft in the source file and in the locale status.

The banner still says **Nunca vamos pedir sua frase de recuperação (seed phrase) nem sua chave privada (private key), e o seu dinheiro não fica com a gente.** Recovery words stay **frase de recuperação**, and the private key stays **chave privada**. The slogan stays **Visível não significa em perigo.** The network names stay **Base** and **Ethereum**.

Please also decide, without changing the safety meaning:

- The unused example now says **Um endereço público que ninguém pode gastar. Ele nunca enviou uma transação.** Everyday readers should not need the technical idea of a burn address. The English meaning stays: a public burn address that has not sent a transaction.
- The welcome captions now use the page names **Conferir um link** and **São mesmo eles?**, and the same slogan as the rest of the site.
- The walk-through card and the walk-through page heading both say **Me explique passo a passo.**, matching the English pattern where both say “Walk me through it.”
- Quoted phrases now use **“ ”**, the same curly quotes already used elsewhere in the Portuguese pages.
- Whether **Quem pode gastar** is clear enough for the signature label that English calls Spender.

## French review sheet

This sheet is for a future French native speaker. An automated pass prepared the French draft. That pass is **not** native-speaker sign-off. French stays marked `MACHINE-DRAFTED TRANSLATION. Needs review by a native speaker.` Do not treat French as reviewed. The other six non-English locales stay marked the same way. Automated review is not native-speaker sign-off for any of them.

The visitor notice is off the French pages, including the help link, the same way it is off the other reviewed languages. All 8 locales now follow that same clean layout. The hidden review string keeps the help link and does not say that native speakers are reviewing the translation, and it does not call the page a machine draft. French stays a machine draft in the source file and in the locale status.

The banner still says **Nous ne vous demanderons jamais votre phrase secrète de récupération (seed phrase) ni votre clé privée (private key), et nous ne détenons jamais vos fonds.** Recovery words stay **phrase secrète de récupération**, and the private key stays **clé privée**. The slogan stays **Visible ne veut pas dire en danger.** The network names stay **Base** and **Ethereum**. The site uses **vous**.

Please also decide, without changing the safety meaning:

- The unused example now says **Une adresse publique que personne ne peut dépenser. Elle n'a envoyé aucune transaction.** Everyday readers should not need the technical idea of a burn address. The English meaning stays: a public burn address that has not sent a transaction.
- The welcome captions now use the page names **Vérifier un lien** and **Est-ce vraiment eux ?**, and the same slogan as the rest of the site.
- The walk-through card and the walk-through page heading both say **Guidez-moi pas à pas.**, matching the English pattern where both say “Walk me through it.”
- Quoted phrases use French guillemets with non-breaking spaces, **« … »**, and a non-breaking space sits before **?**, **!**, **:**, and **;**.
- Whether **Dépenseur** is clear enough for the signature label that English calls Spender.
