import Link from "next/link";
import { AddressChecker } from "@/components/AddressChecker";
import { MiniGuide } from "@/components/MiniGuide";
import { PathCards } from "@/components/PathCards";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1>Get ready for quantum-safe crypto, calmly.</h1>
        <p className="lead">
          One day, Ethereum and Base will move to signatures that even quantum
          computers can&rsquo;t break. Nothing is at risk today — but a little
          preparation now makes the switch easy later. Start with a free,
          read-only check of any address.
        </p>
        <div className="hero-badges">
          <span className="pill">Free &amp; open source</span>
          <span className="pill">Nonprofit</span>
          <span className="pill">No wallet connection</span>
          <span className="pill">Never asks for your keys</span>
        </div>
      </section>

      <section className="section strip" aria-labelledby="strip-heading">
        <h2 id="strip-heading" className="center">
          What&rsquo;s happening? The 30-second version
        </h2>
        <div className="card-grid">
          <div className="mini-card strip-card">
            <h3>What&rsquo;s changing</h3>
            <p>
              Future quantum computers could eventually weaken the math
              today&rsquo;s wallets use. So networks like Base and Ethereum are
              adding newer, quantum-safe locks — the same calm upgrade the rest
              of the internet is making.
            </p>
          </div>
          <div className="mini-card strip-card">
            <h3>Do I need to panic?</h3>
            <p>
              No. Nothing is broken today, no funds are at risk right now, and
              no urgent action is needed. Anyone who says otherwise to rush you
              is trying to scam you.
            </p>
          </div>
          <div className="mini-card strip-card">
            <h3>What this tool does</h3>
            <p>
              Lets you check any public address safely — without connecting a
              wallet — and then helps you prepare at your own pace, with free
              guidance and, later, step-by-step tools.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Mini-guide for newcomers">
        <MiniGuide />
      </section>

      <section className="section" aria-labelledby="check-heading">
        <AddressChecker />
      </section>

      <section className="section" aria-labelledby="how-heading">
        <h2 id="how-heading" className="center">
          What the quick check looks at
        </h2>
        <div className="card-grid">
          <div className="mini-card">
            <h3>Has the key been revealed?</h3>
            <p>
              An address is a fingerprint of your public key. The full key is
              only published when the address <em>sends</em> its first
              transaction. We check the public &ldquo;transactions sent&rdquo;
              counter on Ethereum and Base — if it&rsquo;s above zero, the key
              is visible onchain.
            </p>
          </div>
          <div className="mini-card">
            <h3>Is it a smart contract account?</h3>
            <p>
              Some addresses aren&rsquo;t a single key at all — they&rsquo;re
              programs, like a Safe multisig. Those accounts depend on their
              signers&rsquo; keys, so we tell you to check the signers instead.
            </p>
          </div>
          <div className="mini-card">
            <h3>Why it matters — eventually</h3>
            <p>
              A revealed public key is harmless today. But a large future
              quantum computer could derive the private key from it. The fix is
              a planned, unhurried move to quantum-safe signatures — which this
              project helps you prepare for.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="paths-heading">
        <h2 id="paths-heading" className="center">
          Choose your path
        </h2>
        <p className="section-intro center" style={{ margin: "0 auto" }}>
          Different people need different kinds of help. Pick the one that
          sounds like you — one is live today, the rest are previews of
          what&rsquo;s coming.
        </p>
        <PathCards />
      </section>

      <section className="section">
        <div className="callout neutral">
          <h3>Worried about scams? Good instinct.</h3>
          <p>
            The gap before real migration tools arrive is exactly when fake
            &ldquo;migrate now&rdquo; scams thrive. Learn what a real migration
            will look like — and the red flags that give fakes away — in our{" "}
            <Link href="/safety/">safety guide</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
