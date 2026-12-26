# Quantum leap

A free, open-source, nonprofit web app that helps ordinary people and small
organizations get ready for the move to post-quantum (quantum-safe)
cryptography on **Base** and **Ethereum** — in plain language, with no panic.

> **We will never ask for your seed phrase or private key, and we never hold
> your funds.** Every check on this site is read-only.

## What this early version does

- **Quick check** — paste any public EVM address or ENS name and find out, on
  Ethereum mainnet and Base:
  - whether the address has ever sent a transaction on those two networks
    (a nonce above zero means its public key is visible there). A fresh
    result does not cover other networks, or messages and approvals the
    wallet has signed;
  - whether it is a smart contract account (e.g. a Safe), whose
    quantum-readiness depends on its signers;
  - EIP-7702 delegated EOAs are recognized and treated as exposed EOAs, not
    contract wallets.

  Results come in three plain-language kinds: *not visible on Ethereum or
  Base*, *key exposed (an EOA that has sent transactions)*, and *smart
  contract wallet*.
  Every result states clearly that **exposed does not mean broken** and that
  **no action is needed today**.

- **Path chooser** — five read-only guides, shown as cards. None of them
  moves funds. There is no migration wizard, no co-signer setup, and no
  contract scanner.
  1. *Walk me through it* — **ready to read now.** A seven-step tour. The
     quick check is inside it. Progress stays on this device.
  2. *Not yet — habits for the wait* — **ready to read now.** Habits for
     the wait. There is no email form. A short note says alerts may come
     later, and the page points at this site and the public repository.
  3. *Do it myself* — **ready to read now.** A checklist you can read alone.
     It explains what will change and what to do meanwhile.
  4. *Bring someone I trust* — **ready to read now.** How to sit with
     someone and read together. It can copy a link and print the list. It
     does not hand them your recovery words.
  5. *I run an organization* — **ready to read now.** A planning list for a
     team. It does not scan accounts.

  The guides do not give a date, and they do not promise a later tool.

- **Safety guide** — how to tell a real migration from a scam: real
  migrations never ask for a seed phrase; check official sources only; the red
  flags of fake "migrate now" schemes; what a genuine migration looks like.
  It also explains that a passkey or smart wallet is not a quantum shield,
  and that a counterfactual wallet should be deployed before it is funded.
  A companion note links to the field guide and to AI spending limits.

- **Field guide** (`/field-guide/`) — plain notes for AI tools, major
  networks, stocks, currency payments, and memecoins, with a role filter.
  It never asks for a seed phrase or a private key.

- **AI spending limits** (`/guardrails/`) — a practice guide and an
  on-device demo for daily caps, allowed addresses, a waiting period,
  approval by a person, and an off switch. It does not control a real
  wallet or payment.

- **FAQ** — passkey smart wallets still use elliptic-curve signatures; deploy
  a smart wallet or multisig before sending meaningful funds; what hardware
  wallets (including published Trezor and Ledger notes) do and do not protect.
  Vendor claims are described from the vendor's own pages, not recommended.

- **About** — mission (free, open source, nonprofit), links to official
  sources (Base, Ethereum Foundation, Safe, NIST FIPS 203/204/205), and a
  disclaimer that nothing here is financial or legal advice.

- **Tobyworld** (`/tobyworld/`) — official Tobyworld reference information
  and links. Read-only. It never connects a wallet or handles trades.
  Visitors should verify any contract address directly on the official
  Tobyworld site.

A persistent banner on every page repeats the safety promise.

- **Questions & answers** (`/qa/`) — links out to the hosted Discourse forum, in the visitor's language. The forum is never embedded. House rules and the public helper list stay on the page.

- **Share this guide** (`/share/`) — make a calm link you can send yourself. An optional first name stays in the `#from=` fragment, which never goes to a server. Helpers who want a personal forum invite can create one in the public Discourse community.

Before a public launch, follow [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md). It covers the forum, translation review, the real site address, and deploy as the last step.

## How the check works

The check is pure read-only JSON-RPC, straight from your browser:

| Lookup | RPC call | Meaning |
| --- | --- | --- |
| Transactions sent | `eth_getTransactionCount` | nonce > 0 ⇒ the public key has been revealed onchain |
| Code at address | `eth_getCode` | code present ⇒ smart contract account (special case: a 23-byte `0xef0100…` EIP-7702 designator ⇒ still an EOA, key counts as exposed) |

No wallet connection, no signing, no tracking, no backend — the app is a
fully static site.

## Running locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm test           # unit tests for the check logic (mocked RPC, no network)
npm run typecheck  # TypeScript
npm run build      # static export to ./out — deployable to any static host
npm run verify     # tests, typecheck, build, Home First Load JS, and Next.js pin
```

## Configuration

Public, keyless RPC endpoints are used by default and can be overridden at
build time (see `.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_ETH_RPC_URL` | `https://ethereum-rpc.publicnode.com` | Ethereum mainnet reads + ENS resolution |
| `NEXT_PUBLIC_BASE_RPC_URL` | `https://mainnet.base.org` | Base mainnet reads |
| `NEXT_PUBLIC_SITE_URL` | `https://quantum-leap.example` | Absolute URL used in `robots.txt`, `sitemap.xml`, and JSON-LD. The default is a documented placeholder, not a real host — set this when you deploy. No trailing slash. |
| `NEXT_PUBLIC_FORUM_URL` | `https://quantum-safe-switch.discourse.group` | Hosted Discourse forum linked from `/qa/`. Each language opens its own category. No trailing slash. |

Because the site is static, these values are baked in at build time and
visible to visitors — never put a secret API key in them. `robots.txt` and
`sitemap.xml` are rewritten from `src/lib/routes.json` by
`scripts/generate-static-meta.mjs` before tests and before `next build`.

## Crawlers and the quick check

The site stays a pure static export.

| URL | What it is |
| --- | --- |
| `/robots.txt` | `User-agent: *` / `Allow: /`, plus the sitemap |
| `/sitemap.xml` | Every static page |
| `/llms.txt` | Short notes for AI tools |
| `/llms-full.txt` | Longer notes for AI tools |
| `/agent-spec.json` | Machine-readable check specification |
| `/.well-known/agent.json` | The same specification |
| `/?address=<addr-or-ens>` | Opens the quick check and runs it. Example: `/?address=vitalik.eth` |

Each result panel has a collapsed **Machine-readable JSON** disclosure (with
Copy JSON) and stable `data-agent-role` hooks on the input, submit button,
sample buttons, and verdict.

## Reading aloud

Every page has a **Read this to me** button at the top of the main content.
It uses the device's built-in speech (`speechSynthesis`): no server, no
third-party voice, and no tracking. The safety promise is read first. A hex
address is spoken as "your address". If the device has no voice for the page
language, the button stays in place and explains how to add one, and the page
is not read in another language. Reading speed is the only saved choice
(`qss-speech-rate` in localStorage). Passages can opt out later with
`data-read="skip"` or `data-skip`.

## Tech stack

- [Next.js](https://nextjs.org/) 15 (App Router, `output: "export"` — pure
  static site, deployable to any static/edge host)
- TypeScript, React 19
- [viem](https://viem.sh/) for JSON-RPC and ENS
- Vitest for tests
- Hand-written CSS (no UI framework) — neutral, original, accessible,
  mobile-friendly design

## Project principles

- **Free and open source** (MIT) — see [LICENSE](./LICENSE).
- **Nonprofit**: no token, no fees, no data collection.
- **Read-only**: never connects to a wallet, never signs, never asks for
  secrets, never holds funds.
- **Calm**: exposed does not mean broken; nothing needs to happen today.

## Disclaimer

Educational information only — not financial, investment, legal, tax, or
security advice. Timelines for Base, Safe, Ethereum, or this project are
targets, not commitments. Software provided "as is" under the MIT license.
