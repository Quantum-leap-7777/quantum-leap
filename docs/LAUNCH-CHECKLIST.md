# Before we go live

This is a plain checklist for the people getting Quantum leap ready. Do the steps in order. Do not skip the safety ones. The last step is the only one that puts the site on the public internet.

The site stays read-only. It never asks for a seed phrase, recovery words, or a private key, and it never holds funds.

## 1. Set up the community forum

The hosted Discourse forum is at `https://quantum-safe-switch.discourse.group`. The Questions & answers page (`/qa/`) links out to it. The forum is never embedded in this site.

Already done:

- Private messages and direct chats are restricted to staff only. Help stays in public posts, so everyone can check the advice.
- The seven community promises are pinned in every language we ship: English, Spanish, Simplified Chinese, Hindi, Arabic, Portuguese (Brazil), French, and Japanese. The English wording is in `src/i18n/messages/en.ts` under `qa.promises`.
- The Official Helper badge exists. The public helper list on `/qa/` starts with `@qss_admin`. Helpers only reply in public.
- Each of the 8 languages has its own category, and `/qa/` opens that category in a new tab.
- The forum is locked until launch: `login_required: true`, `invite_only: true`, and `allow_index_in_robots_txt: false`.

Still to do, right before Go Live:

- Recruit two or three volunteer moderators who live in different time zones, so someone is around when a report comes in.
- Unlock the forum for visitors, as described in section 8.

## 2. Ask native speakers to review the translations

Every language except English is a machine draft. The note is at the top of each file in `src/i18n/messages/`. How to edit a line is in [CONTRIBUTING-TRANSLATIONS.md](../CONTRIBUTING-TRANSLATIONS.md).

Start with Arabic and Japanese. On those two, read the safety banner and the check result first, including the line that appears for a used wallet. Then read the rest of those two languages. After that, review Spanish, Simplified Chinese, Hindi, Portuguese (Brazil), and French.

Traditional Chinese is not a language on the site yet. The language menu says it is planned. Browsers set to Traditional Chinese still get English.

## 3. Ethereum's Hegotá split and Bogotá

The December 17, 2026 ACDE #251 scope update is historical. On December 29, 2026, ACDE #252 split Hegotá. Post-quantum validator key registration (EIP-8483) moves to Heze and a separate, still unnamed execution companion fork, ahead of Izar. Bogotá is a later fork that will carry Frame transactions (EIP-8141) and EIP-7851 and EIP-8151, which help retire old account keys. Ansgar Dietrichs said Bogotá still aims for the end of the first quarter or early in the second quarter of 2027. That is a target one core developer gave, not a confirmed schedule. The Ethereum Foundation's December 8, 2026 statement that Hegotá would reach mainnet in the first quarter of 2027 predates the split. Heze, Izar, and Bogotá have no confirmed mainnet dates. The default account design and the full Bogotá specification freeze are still open. Everyday notes may say Bogotá is aimed at around March or April 2027, with details still being finalized, and that it is not live yet. Do not guess a mainnet date. A December 21, 2026 research note describes a planned direction, not a live change: an existing wallet could keep the same address and switch to a post-quantum key in one transaction. Say that this is planned, and that it is not live today. VOUCH (EIP-8565) was chosen for devnet testing and is not scheduled for Bogotá. A shared Keystore (EIP-8571) has no fork assignment.

## 4. Keep the five paths honest

All five paths are on the site. None of them moves funds, and none of them asks for a seed phrase or a private key.

Ready to read now. All five are open. None of them connects a wallet or moves money. They are not a wizard, a co-signer setup, or a scanner:

- Walk me through it. A seven-step tour. The quick check is inside it. Progress stays on the device.
- Not yet — habits for the wait. Habits you can follow while you wait.
- Do it myself
- Bring someone I trust
- I run an organization

Do not put a date on these pages, and do not promise that a tool is coming. If a later path is added, it stays read-only: no seed phrase, no private key, and no funds held here.

## 5. Set the real site address

As of this checklist, `NEXT_PUBLIC_SITE_URL` is still unset. A build without it uses the placeholder `https://quantum-leap.example`. Set it to the real address before you build for the public. No trailing slash. That address is written into `robots.txt`, `sitemap.xml`, and the page description for search tools. Do not launch while the placeholder is still in those files. See the Configuration section in the [README](../README.md).

## 6. Alerts stay a note, with no email box

Habits for the wait, and the last step of Walk me through it, show a short note that alerts may come later. There is no email box, nothing is stored, and the page does not collect an address. These pages must never ask for a wallet, a seed phrase, or a private key.

## 7. Set the security headers on the host

`next.config.mjs` does not set headers. A static export cannot send them. Set them on the host, for every path.

A ready-to-copy example is [docs/examples/_headers](examples/_headers). It is not part of the export. Do not move it into `public/` until you mean for the host to apply it. Cloudflare Pages and Netlify read a file named `_headers` at the site root.

The example sets:

- **Content-Security-Policy.** `connect-src` allows only this site and the two public services the quick check calls: `https://ethereum-rpc.publicnode.com` and `https://mainnet.base.org`. `frame-ancestors` is `'none'`, so no other site can put this page in a frame. `default-src`, `style-src`, `img-src`, and `font-src` are `'self'`. Fonts are files on this site. The built pages have no inline style tags and no style attributes, so `style-src` does not need `'unsafe-inline'`.
- **`script-src` is `'self' 'unsafe-inline'`.** Next writes inline scripts into every HTML file: the language script, the welcome script, and a set of flight-data scripts. The flight scripts are different on every page and change whenever the page text changes. A hash for each script would have to be rebuilt for all 8 languages after every edit, and it would still miss the next build. A nonce does not work here either. The HTML is already built, and a static host cannot stamp a new nonce into both the header and every script tag. `'unsafe-inline'` is what lets the pages run.
- **X-Content-Type-Options:** `nosniff`
- **Referrer-Policy:** `no-referrer`. A link the visitor follows does not send this site's address. `strict-origin` would send the site name only. `no-referrer` sends nothing, which fits a site that does not need to be identified.
- **Permissions-Policy:** camera, microphone, location, payment, and USB are off.
- **X-Frame-Options:** `DENY`, for browsers that ignore `frame-ancestors`.

If `NEXT_PUBLIC_ETH_RPC_URL` or `NEXT_PUBLIC_BASE_RPC_URL` points at a different host, change `connect-src` to that host before launch. The example matches the default hosts in `src/lib/rpcHosts.ts`.

## 8. Go live

This is the last step. Do it only after the steps above are done.

- Run `npm test`, `npm run typecheck`, and `npm run build`.
- Check the safety banner on a page in every language.
- Open `/qa/` and confirm Ask the community opens that language's Discourse category in a new tab.
- On Discourse, turn off `login_required` and `invite_only`, and turn on `allow_index_in_robots_txt`, when launching.
- Confirm the host is sending the headers from the example, including the content security policy.
- Deploy the static `out/` folder to the host.

Do not deploy before this checklist is done.
