# Recorded read-aloud clips

The reader chooses `/audio/<locale>/<routeKey>.mp3` from the current page when someone taps **Read this to me**, and starts that clip in the same tap. The first page load does not fetch any audio file. `public/audio/manifest.json` still lists every clip.

Clips for all eight languages live in `public/audio/<locale>/`. English uses `en-US-AvaMultilingualNeural`. The other voices are `es-MX-DaliaNeural`, `zh-CN-XiaoxiaoNeural`, `hi-IN-SwaraNeural`, `ar-SA-ZariyahNeural`, `pt-BR-FranciscaNeural`, `fr-FR-DeniseNeural`, and `ja-JP-NanamiNeural`, all at rate `-4%`.

When a clip is ready, add one line per language and page:

```json
{
  "en/home": "/audio/en/home.mp3",
  "es/field-guide": "/audio/es/field-guide.mp3"
}
```

Put the file at `public/audio/<locale>/<routeKey>.mp3`. Opus, Ogg, and M4A also work if the path ends in `.opus`, `.ogg`, or `.m4a`.

Route keys:

- `home` for `/`
- `paths`, `paths-do-it-myself`, `paths-walk-me-through`, `paths-keep-me-safe`, `paths-bring-someone`, `paths-organizations`
- `safety`, `field-guide`, `help`, `check-link`, `verify`, `faq`, `qa`, `about`, `working-group`, `license`

`node scripts/generate-read-aloud-audio.mjs` prints those keys. After `npm run build`, `node scripts/generate-read-aloud-audio.mjs --extract` writes a rough page dump under `tmp/read-aloud-text/`. `node scripts/generate-en-read-aloud.mjs` records the English clips, and `node scripts/generate-locale-read-aloud.mjs` records the other seven languages, with the same spoken rules as the reader: the safety line on Home, the closing reminder on each page, and no raw URLs. The visible safety banner stays on the page either way. A walk-through page plays its recorded clip. A narrowed field-guide role still uses the device voice, because that view no longer matches the full-page clip.

If the page has no recorded clip, or the file fails to load, the page uses the device voice.
