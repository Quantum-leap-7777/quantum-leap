import type { Metadata } from "next";
import Link from "next/link";
import { NotifySignup } from "@/components/NotifySignup";

export const metadata: Metadata = {
  title: "Keep me safe meanwhile",
  description:
    "No migration today — practical, free habits that keep your crypto keys as safe as possible until post-quantum tools are ready on Base and Ethereum.",
};

export default function KeepMeSafePage() {
  return (
    <article className="page">
      <p className="soon-banner" style={{ background: "var(--ok-bg)", borderColor: "var(--ok-line)", color: "var(--ok-ink)" }}>
        Available now
      </p>
      <h1>Not yet — keep me safe meanwhile</h1>
      <p className="lead">
        You don&rsquo;t want to migrate anything today, and that&rsquo;s a
        perfectly sound choice — there&rsquo;s nothing to migrate <em>to</em>{" "}
        yet. These habits cost nothing and keep you in the best possible
        position until the tools arrive.
      </p>

      <section className="content-section">
        <h2>1. Understand the one-send rule</h2>
        <p>
          An address keeps its public key hidden{" "}
          <strong>
            only until it sends its first transaction (or signs its first
            onchain approval)
          </strong>
          . A fresh address that only ever <em>receives</em> stays hidden
          behind a one-way fingerprint that even a quantum computer can&rsquo;t
          reverse.
        </p>
        <div className="callout good">
          <p>
            <strong>Practical habit:</strong> for savings you won&rsquo;t touch
            for years, receive them at a fresh address and let it sit. Check
            any address with the <Link href="/">quick check</Link>. If it says
            the key is not visible on Ethereum or Base, sending from it on
            those networks is what would change that. Other networks, or a
            message you signed, can show the key too. That is okay.
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>2. Don&rsquo;t reuse one address for everything</h2>
        <p>
          Keep a separate everyday address for spending and interacting with
          apps, and quieter addresses for long-term holdings. The everyday
          address will have an exposed key — that&rsquo;s fine and normal — and
          your savings keep their head start.
        </p>
      </section>

      <section className="content-section">
        <h2>3. If you use a Safe or other smart wallet</h2>
        <p>
          Smart contract accounts depend on their <strong>signers&rsquo;</strong>{" "}
          keys. Know who your signers are, check each signer address with the
          quick check, and keep your signer set up to date (remove old devices
          and departed people). Smart accounts can usually rotate keys without
          moving funds, which will make adopting post-quantum signers easier.
        </p>
        <p>
          A <strong>passkey</strong> — a fingerprint or face login stored by
          your phone — does not change that. The usual passkey signature
          (WebAuthn&rsquo;s ES256) is still an elliptic-curve signature, on a
          curve called P-256. A smart wallet that uses one, including
          Coinbase&rsquo;s passkey wallet, is not automatically quantum-safe.
          Exposed does not mean broken. The calm upside is the one above: many
          of these accounts can later change who may sign, or how a signature
          is checked, without moving the funds. A plain one-key account cannot.
          Not every contract can be changed, and quantum-safe signers are a
          plan until the networks support them. The{" "}
          <Link href="/faq/#passkeys">FAQ</Link> has the sources.
        </p>
      </section>

      <section className="content-section" id="deploy-first">
        <h2>4. Deploy the wallet before you fund it</h2>
        <p>
          Some smart wallets and multisigs can show you an address before the
          program exists onchain. Ethereum can predict that address with{" "}
          <strong>CREATE2</strong>. People call this{" "}
          <strong>counterfactual</strong>: the address is real, the contract is
          not deployed yet, and it can still receive funds.
        </p>
        <p>
          Addresses are 160 bits long. In the long run, a collision search —
          hunting for a <em>different</em> program that lands on that same
          not-yet-deployed address — gets cheaper if quantum search improves.
          Vitalik Buterin described the multisig version of this risk in{" "}
          <a
            href="https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356"
            target="_blank"
            rel="noopener noreferrer"
          >
            2021
          </a>
          , and in December 2026 he wrote again that keeping 20-byte addresses
          means either lengthening them or accepting weaker collision
          resistance (
          <a
            href="https://ethresear.ch/t/sha3-384-vs-shake256-384-and-40b-vs-48b-for-100-year-ethereum-state-trees-sponge-cliffs-evm-spill-and-benchmarks/26397"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ethereum Research
          </a>
          ). This is not an emergency. Nobody&rsquo;s laptop is doing that
          search today, and a contract that is already deployed is not the case
          he flagged.
        </p>
        <div className="callout good">
          <p>
            <strong>The habit:</strong> deploy the smart wallet or multisig
            onchain before you send meaningful funds, then check that code is
            there. The <Link href="/">quick check</Link> already looks for
            code. No code means nothing is deployed at that address yet. Code
            present means a program is there — for a large balance, also
            confirm it in a block explorer you open yourself. More detail is
            in the <Link href="/faq/#deploy-first">FAQ</Link>.
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>5. Guard against the real near-term threat: scams</h2>
        <p>
          For the next few years, the biggest quantum-related danger
          isn&rsquo;t a quantum computer — it&rsquo;s people pretending one is
          coming <em>right now</em> to panic you into &ldquo;migrating&rdquo;
          into their pocket. Real migrations never ask for your seed phrase and
          never arrive by DM.
        </p>
        <div className="callout danger">
          <p>
            If anything or anyone urges you to &ldquo;migrate immediately or
            lose your funds&rdquo;, it is a scam. Read{" "}
            <Link href="/safety/">how to spot fake migrations</Link>.
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>6. Let the news come to you</h2>
        <p>
          You don&rsquo;t need to monitor research papers. Follow official
          channels —{" "}
          <a href="https://base.org" target="_blank" rel="noopener noreferrer">
            base.org
          </a>
          ,{" "}
          <a
            href="https://ethereum.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            ethereum.org
          </a>{" "}
          and{" "}
          <a
            href="https://safe.global"
            target="_blank"
            rel="noopener noreferrer"
          >
            safe.global
          </a>{" "}
          — and ignore everything else.
        </p>
        <NotifySignup />
      </section>
    </article>
  );
}
