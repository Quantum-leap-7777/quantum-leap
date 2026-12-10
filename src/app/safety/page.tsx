import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Safety guide — spotting fake migrations",
  description:
    "How to do a crypto migration safely: real migrations never ask for your seed phrase, how to spot fake 'migrate now' scams, and what a genuine post-quantum migration looks like.",
};

export default function SafetyPage() {
  return (
    <article className="page">
      <h1>Safety guide</h1>
      <p className="lead">
        Whenever a big change is coming to crypto, scammers get there first.
        The move to quantum-safe accounts will be no different. This page is
        everything you need to tell a real migration from a trap — worth five
        minutes even if you never use the rest of this site.
      </p>

      <section className="content-section">
        <h2>The one rule that beats almost every scam</h2>
        <div className="callout danger">
          <h3>A real migration never asks for your seed phrase.</h3>
          <p>
            Not to &ldquo;verify&rdquo; your wallet. Not to &ldquo;sync&rdquo;
            it. Not to &ldquo;restore&rdquo; it on a migration site. Not even
            typed into your own wallet&rsquo;s website. Your seed phrase and
            private keys go into exactly one place: your own wallet app or
            hardware device, which you set up yourself. Anyone who asks for
            them — a website, a support agent, a popup, a friend&rsquo;s
            hacked account — is stealing from you.
          </p>
        </div>
        <p>
          This is why every page of this site carries the same banner: we will
          never ask for your seed phrase or private key, and we never hold your
          funds. Any site claiming to be us that breaks that promise is fake.
        </p>
      </section>

      <section className="content-section">
        <h2>Check official sources only</h2>
        <p>
          News about post-quantum support will come from a small number of
          official places. Bookmark them now, while nothing is urgent:
        </p>
        <ul>
          <li>
            <a href="https://base.org" target="_blank" rel="noopener noreferrer">
              base.org
            </a>{" "}
            — Base announcements and documentation.
          </li>
          <li>
            <a
              href="https://ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              ethereum.org
            </a>{" "}
            and{" "}
            <a
              href="https://blog.ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              blog.ethereum.org
            </a>{" "}
            — the Ethereum Foundation, including its post-quantum roadmap work.
          </li>
          <li>
            <a
              href="https://safe.global"
              target="_blank"
              rel="noopener noreferrer"
            >
              safe.global
            </a>{" "}
            — Safe smart accounts.
          </li>
          <li>
            Your own wallet&rsquo;s official site — typed by hand or from your
            own bookmark, never from a link someone sent you.
          </li>
        </ul>
        <div className="callout warn">
          <p>
            <strong>Reach sites by bookmark, not by search or links.</strong>{" "}
            Scammers buy search ads and register lookalike domains (base‑org
            .com, safe‑migration.xyz). One letter of difference is enough.
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>How to spot a fake &ldquo;migrate now&rdquo; scam</h2>
        <p>Fake migrations share a fingerprint. Any one of these is a red flag:</p>
        <ul>
          <li>
            <strong>Manufactured urgency.</strong> &ldquo;Migrate in the next
            48 hours or your funds are lost forever.&rdquo; Real network
            changes are announced months or years ahead and never strand your
            funds on a deadline.
          </li>
          <li>
            <strong>It came to you.</strong> A DM, email, text, popup, or
            social media reply telling you to migrate. Real migrations are
            announced publicly; nobody contacts you individually.
          </li>
          <li>
            <strong>It wants your seed phrase or private key</strong> — in any
            form, for any reason, on any screen. Always a scam, full stop.
          </li>
          <li>
            <strong>&ldquo;Support&rdquo; offers to help.</strong> Fake support
            agents in Discord, Telegram, X replies, or even phone calls, often
            responding instantly when you mention a problem. Real teams never
            DM first and never ask for keys or remote access to your screen.
          </li>
          <li>
            <strong>A blind signature.</strong> A site that asks you to sign
            something your wallet can&rsquo;t clearly explain, or to approve a
            &ldquo;migration contract&rdquo; with unlimited access to your
            tokens.
          </li>
          <li>
            <strong>Giveaway bait.</strong> &ldquo;Migrate through this link
            and receive bonus tokens / an airdrop.&rdquo; Real migrations
            don&rsquo;t pay you to hurry.
          </li>
          <li>
            <strong>A QR code to &ldquo;sync&rdquo; your wallet</strong> or a
            request to install remote-control software like AnyDesk or
            TeamViewer.
          </li>
        </ul>
      </section>

      <section className="content-section">
        <h2>What a real migration will look like</h2>
        <ol>
          <li>
            <strong>Announced long in advance</strong> on official channels
            (the ones above), discussed openly, and covered by independent
            news — not revealed to you personally.
          </li>
          <li>
            <strong>No deadline panic.</strong> Your old address keeps working.
            You choose when to move, and moving later costs you nothing but
            time.
          </li>
          <li>
            <strong>Open source and audited.</strong> The tools are public,
            reviewed by independent auditors, and testable on a test network
            with play money first.
          </li>
          <li>
            <strong>You stay in control.</strong> You move funds yourself, from
            your own wallet, signing ordinary transactions your wallet can
            display and explain. Nobody else ever holds your funds mid-flight.
          </li>
          <li>
            <strong>It starts with a destination, not a departure.</strong> A
            real flow has you create and verify your new quantum-safe account
            first — a scam wants your funds &ldquo;temporarily&rdquo; parked
            somewhere else.
          </li>
        </ol>
        <p>
          When our own migration wizard launches (
          <Link href="/paths/do-it-myself/">see the plan and timeline</Link>),
          it will follow exactly this shape — and if anything claiming to be us
          doesn&rsquo;t, treat it as fake.
        </p>
      </section>

      <section className="content-section">
        <h2>If you think you&rsquo;ve been targeted</h2>
        <ul>
          <li>
            Shared your seed phrase? Treat the wallet as compromised: move
            funds immediately to a brand-new wallet created on a clean device.
          </li>
          <li>
            Signed something suspicious? Use a token-approval checker from an
            official source to review and revoke approvals.
          </li>
          <li>
            Report the scam to the platform where it found you — it genuinely
            helps the next person.
          </li>
        </ul>
        <div className="callout good">
          <p>
            <strong>Remember:</strong> as of today, no quantum computer exists
            that can break an Ethereum or Base key.{" "}
            <strong>
              Anyone telling you otherwise to hurry you is lying.
            </strong>{" "}
            You have time to do everything calmly.
          </p>
        </div>
      </section>
    </article>
  );
}
