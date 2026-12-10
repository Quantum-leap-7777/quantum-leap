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
            any address with the <Link href="/">quick check</Link> — if it says
            &ldquo;key not exposed&rdquo;, sending from it is what would change
            that.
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
      </section>

      <section className="content-section">
        <h2>4. Guard against the real near-term threat: scams</h2>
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
        <h2>5. Let the news come to you</h2>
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
