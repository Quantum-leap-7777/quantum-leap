# Before we go live

This is a plain checklist for the people getting Quantum-Safe Switch ready. Do the steps in order. Do not skip the safety ones. The last step is the only one that puts the site on the public internet.

The site stays read-only. It never asks for a seed phrase, recovery words, or a private key, and it never holds funds.

## 1. Set up the community forum

The Questions & answers page (`/qa/`) is a placeholder. The "Ask the community" button does nothing yet, and it must stay that way until this step is done.

Use a hosted Discourse forum. Link out to it from this site. Do not embed the forum inside the page.

- Turn off member-to-member private messages. Help stays in public posts, so everyone can check the advice.
- Pin the seven community promises in every language we ship: English, Spanish, Simplified Chinese, Hindi, Arabic, Portuguese (Brazil), French, and Japanese. The English wording is in `src/i18n/messages/en.ts` under `qa.promises`.
- Give real helpers a visible helper badge, and publish a helper list on this site. Helpers only reply in public.
- Make a category for each language, so people can read in their own language.
- Recruit two or three volunteer moderators who live in different time zones, so someone is around when a report comes in.

When that is ready, replace the "Community coming soon" label and the disabled Ask button with a real link to the forum. The button must not be a link before then. The test in `src/components/AskCommunityButton.test.ts` checks that it has no `href`.

## 2. Ask native speakers to review the translations

Every language except English is a machine draft. The note is at the top of each file in `src/i18n/messages/`. How to edit a line is in [CONTRIBUTING-TRANSLATIONS.md](../CONTRIBUTING-TRANSLATIONS.md).

Start with Arabic and Japanese. On those two, read the safety banner and the check result first, including the line that appears for a used wallet. Then read the rest of those two languages. After that, review Spanish, Simplified Chinese, Hindi, Portuguese (Brazil), and French.

Traditional Chinese is not a language on the site yet. The language menu says it is planned. Browsers set to Traditional Chinese still get English.

## 3. Update the words after Ethereum's Hegotá scope

Ethereum's Hegotá scope is due on December 17, 2026. After it is published, read it and update the pages that talk about what is changing and when. Do not guess dates. If a date is still a target, say that it is a target.

## 4. Keep the five paths honest

All five paths are on the site. None of them moves funds, and none of them asks for a seed phrase or a private key.

Ready to use now:

- Walk me through it. A seven-step tour. The quick check is inside it. Progress stays on the device.
- Not yet — keep me safe meanwhile. Habits you can follow while you wait.

Guide only for now. Each one explains what will change and what to do meanwhile. They are not a wizard, a co-signer setup, or a scanner:

- Do it myself
- Bring someone I trust
- I run an organization

Do not put a date on these pages, and do not promise that a tool is coming. If a later path is added, it stays read-only: no seed phrase, no private key, and no funds held here.

## 5. Set the real site address

`NEXT_PUBLIC_SITE_URL` still uses the placeholder `https://quantum-safe-switch.example`. Set it to the real address before you build for the public. No trailing slash. That address is written into `robots.txt`, `sitemap.xml`, and the page description for search tools. See the Configuration section in the [README](../README.md).

## 6. Replace the "Alerts are coming soon" line

Keep me safe meanwhile, and the last step of Walk me through it, say "Alerts are coming soon." There is no email box, and the unused email labels are not in the copy. Nothing is stored. Before launch, replace that line with a real signup that only asks for an email address, or leave the line and do not collect addresses. It must never ask for a wallet, a seed phrase, or a private key.

## 7. Go live

This is the last step. Do it only after the steps above are done.

- Run `npm test`, `npm run typecheck`, and `npm run build`.
- Check the safety banner on a page in every language.
- Open `/qa/` and confirm the Ask button is either a real forum link or still disabled with no `href`.
- Deploy the static `out/` folder to the host.

Do not deploy before this checklist is done.
