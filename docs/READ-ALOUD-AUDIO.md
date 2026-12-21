# Recorded read-aloud clips

The reader checks `public/audio/manifest.json` only after someone taps **Read this to me**. The first page load does not fetch the manifest or any audio file.

The manifest starts empty:

```json
{}
```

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

`node scripts/generate-read-aloud-audio.mjs` prints those keys. After `npm run build`, `node scripts/generate-read-aloud-audio.mjs --extract` writes the page text under `tmp/read-aloud-text/`. The safety promise is spoken at the start of a listening session, and the closing reminder is spoken on the last page, slide, or step. The visible safety banner stays on the page either way. Drop the files in and update the manifest. The player does not need another change.

The tap starts the manifest check. If that check has already finished and a clip is listed, the clip plays. If the check is still in flight, the device voice starts in the same tap so the reading is not lost. A later tap can use the clip. If a clip is missing, or the file fails to load, the page uses the device voice.
