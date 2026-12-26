# Recorded read-aloud clips

The reader chooses `/__cursor/assets/audio/<locale>/<routeKey>.mp3` from the current page when someone taps **Read this to me**, and starts that clip in the same tap. The first page load does not fetch any audio file. `public/__cursor/assets/audio/manifest.json` lists the page clips. The 64 welcome and mini-guide clips (`intro-1` through `intro-5` and `mini-1` through `mini-3`, in each of the eight locales) are loaded directly by `clipForCurrentView` and are intentionally left out of the manifest.

Clips for all eight languages live in `public/__cursor/assets/audio/<locale>/`. English uses `en-US-AvaMultilingualNeural`. The other voices are `es-MX-DaliaNeural`, `zh-CN-XiaoxiaoNeural`, `hi-IN-SwaraNeural`, `ar-SA-ZariyahNeural`, `pt-BR-FranciscaNeural`, `fr-FR-DeniseNeural`, and `ja-JP-NanamiNeural`, all at rate `-4%`.

When a clip is ready, add one line per language and page:

```json
{
  "en/home": "/__cursor/assets/audio/en/home.mp3",
  "es/verify": "/__cursor/assets/audio/es/verify.mp3"
}
```

Put the file at `public/__cursor/assets/audio/<locale>/<routeKey>.mp3`. Opus, Ogg, and M4A also work if the path ends in `.opus`, `.ogg`, or `.m4a`.

Route keys:

- `home` for `/`
- `paths`, `paths-do-it-myself`, `paths-walk-me-through`, `paths-keep-me-safe`, `paths-bring-someone`, `paths-organizations`
- `safety`, `field-guide`, `help`, `check-link`, `verify`, `guardrails`, `faq`, `qa`, `share`, `about`, `working-group`, `tobyworld`, `license`

`node scripts/generate-read-aloud-audio.mjs` prints those keys. After `npm run build`, `node scripts/generate-read-aloud-audio.mjs --extract` writes a rough page dump under `tmp/read-aloud-text/`. `node scripts/generate-en-read-aloud.mjs` records the English clips, and `node scripts/generate-locale-read-aloud.mjs` records the other seven languages, with the same spoken rules as the reader: the safety line on Home, the closing reminder on each page, and no raw URLs. The visible safety banner stays on the page either way. A walk-through page plays its recorded clip.

If the page has no recorded clip, or the file fails to load, the page uses the device voice.
