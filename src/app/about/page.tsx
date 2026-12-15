import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Quantum-Safe Switch is a free, open-source, nonprofit project helping people prepare for post-quantum cryptography on Base and Ethereum.",
};

const REPO_URL = "https://origin.cursor.com/git/chad-karl/quantum-leap";

export default function AboutPage() {
  return (
    <article className="page">
      <h1>About Quantum-Safe Switch</h1>
      <p className="lead">
        A free, open-source, nonprofit project with one goal: when Ethereum and
        Base move to quantum-safe cryptography, ordinary people and small
        organizations should be able to make the switch safely — without
        panic, without jargon, and without getting scammed.
      </p>

      <section className="content-section">
        <h2>What we believe</h2>
        <ul>
          <li>
            <strong>Free, for everyone.</strong> Quantum readiness
            shouldn&rsquo;t be a premium feature. Everything here is free to
            use and always will be.
          </li>
          <li>
            <strong>Open source.</strong> All code is public under the MIT
            license, so anyone can inspect it, run it themselves, or improve
            it. <a href={REPO_URL}>Browse the source</a>.
          </li>
          <li>
            <strong>Nonprofit.</strong> No token, no fees, no commissions, no
            data sales. We never take custody of funds.
          </li>
          <li>
            <strong>Calm over hype.</strong> No countdown clocks, no fear. The
            honest message is: nothing is broken today, and preparation beats
            panic.
          </li>
          <li>
            <strong>Safety first.</strong> We will never ask for your seed
            phrase or private key. Every check on this site is read-only.
          </li>
        </ul>
      </section>

      <section className="content-section">
        <h2>Why this matters</h2>
        <p>
          Today&rsquo;s crypto signatures rely on math that a sufficiently
          large quantum computer could one day undo: given a{" "}
          <em>public</em> key, it could compute the <em>private</em> key. No
          such machine exists, and nobody knows exactly when one will. The
          sensible response isn&rsquo;t fear — it&rsquo;s the same unhurried
          upgrade the whole internet is doing, using new standards already
          published by NIST. Ethereum, Base, and wallet teams are building that
          path; our job is making it walkable for non-experts.
        </p>
      </section>

      <section className="content-section">
        <h2>Official sources we point to</h2>
        <ul>
          <li>
            <a href="https://base.org" target="_blank" rel="noopener noreferrer">
              Base
            </a>{" "}
            — announcements and documentation for the Base network.
          </li>
          <li>
            <a
              href="https://ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ethereum Foundation
            </a>{" "}
            — including its{" "}
            <a
              href="https://ethereum.org/en/roadmap/"
              target="_blank"
              rel="noopener noreferrer"
            >
              roadmap
            </a>{" "}
            and post-quantum research on{" "}
            <a
              href="https://blog.ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              blog.ethereum.org
            </a>
            .
          </li>
          <li>
            <a
              href="https://safe.global"
              target="_blank"
              rel="noopener noreferrer"
            >
              Safe
            </a>{" "}
            — the most widely used smart contract account.
          </li>
          <li>
            NIST post-quantum cryptography standards:{" "}
            <a
              href="https://csrc.nist.gov/pubs/fips/203/final"
              target="_blank"
              rel="noopener noreferrer"
            >
              FIPS 203
            </a>{" "}
            (ML-KEM, key encapsulation),{" "}
            <a
              href="https://csrc.nist.gov/pubs/fips/204/final"
              target="_blank"
              rel="noopener noreferrer"
            >
              FIPS 204
            </a>{" "}
            (ML-DSA, signatures), and{" "}
            <a
              href="https://csrc.nist.gov/pubs/fips/205/final"
              target="_blank"
              rel="noopener noreferrer"
            >
              FIPS 205
            </a>{" "}
            (SLH-DSA, hash-based signatures).
          </li>
        </ul>
      </section>

      <section className="content-section">
        <h2>What phase 1 includes</h2>
        <ul>
          <li>
            The <Link href="/">quick check</Link>: a read-only look at Ethereum
            and Base only. A quiet result there does not cover other networks
            or messages you signed. It also says whether an address is a smart
            contract account.
          </li>
          <li>
            The <Link href="/paths/keep-me-safe/">keep-me-safe guidance</Link>{" "}
            for people who want to wait safely.
          </li>
          <li>
            The <Link href="/safety/">safety guide</Link> on spotting fake
            migrations.
          </li>
          <li>
            An <Link href="/faq/">FAQ</Link> on keys that may be visible
            elsewhere, passkeys, deploying a wallet before you fund it, and
            hardware wallets.
          </li>
          <li>
            A <Link href="/paths/walk-me-through/">step-by-step tour</Link> for
            a first visit, plus previews of the other three{" "}
            <Link href="/paths/">paths</Link>.
          </li>
        </ul>
      </section>

      <section className="content-section">
        <h2>Disclaimer</h2>
        <div className="callout neutral">
          <p>
            Quantum-Safe Switch provides educational information only. Nothing
            on this site is financial, investment, legal, tax, or security
            advice, and nothing here creates any professional relationship.
            Timelines mentioned for Base, Safe, Ethereum, or this project are
            targets, not commitments. The software is provided &ldquo;as
            is&rdquo;, without warranty of any kind, under the{" "}
            <a href={`${REPO_URL}/blob/main/LICENSE`}>MIT license</a>. Always
            verify important decisions against official sources, and never
            share your seed phrase or private keys with anyone — including us.
          </p>
        </div>
      </section>
    </article>
  );
}
