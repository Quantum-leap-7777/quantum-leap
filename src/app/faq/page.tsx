import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Plain-language answers: a key can be visible outside Ethereum and Base, passkey wallets still use today's math, deploy a wallet before you fund it, and what hardware wallets do and do not protect.",
};

export default function FaqPage() {
  return (
    <article className="page">
      <h1>Questions people ask</h1>
      <p className="lead">
        Short answers for a first visit. Nothing here is an emergency.{" "}
        <strong>Exposed does not mean broken</strong>, and no urgent action is
        needed today. These notes are educational. They are not a product
        recommendation, and not financial or legal advice.
      </p>

      <section className="content-section" id="passkeys">
        <h2>Are passkey smart wallets quantum-safe?</h2>
        <p>
          No. A passkey feels different from a seed phrase, but the signature
          underneath is still the kind of math a future quantum computer is
          expected to threaten. A smart wallet is not automatically
          quantum-safe.
        </p>
        <p>
          A <strong>passkey</strong> is a login your phone or computer keeps
          for you, using a web standard called{" "}
          <a
            href="https://www.w3.org/TR/webauthn-2/#sctn-alg-identifier"
            target="_blank"
            rel="noopener noreferrer"
          >
            WebAuthn
          </a>
          . You approve with a fingerprint, a face, or a device PIN. The common
          WebAuthn algorithm, called ES256, is an{" "}
          <strong>elliptic-curve</strong> signature: ECDSA on a curve named
          P-256, also called secp256r1. An elliptic curve is a one-way math
          problem — easy to sign with the private key, believed to be
          infeasible for today&rsquo;s computers to reverse from the public
          key.{" "}
          <a
            href="https://csrc.nist.gov/projects/post-quantum-cryptography"
            target="_blank"
            rel="noopener noreferrer"
          >
            NIST&rsquo;s post-quantum project
          </a>{" "}
          exists because a large enough quantum computer, running Shor&rsquo;s
          algorithm, could reverse that kind of problem. The same is true of
          secp256k1, the curve ordinary Ethereum accounts use. P-256 is a
          different curve, not a quantum-safe one. NIST describes P-256 in{" "}
          <a
            href="https://csrc.nist.gov/pubs/fips/186-5/final"
            target="_blank"
            rel="noopener noreferrer"
          >
            FIPS 186-5
          </a>
          .
        </p>
        <p>
          A <strong>smart wallet</strong> (a smart contract account) is a
          program that decides who may approve a payment. Some of them let a
          passkey be an owner. Coinbase&rsquo;s published smart-wallet code, for
          example, stores a passkey owner as a 64-byte public key and checks a
          WebAuthn signature on secp256r1. An Ethereum-address owner on that
          same wallet is checked with secp256k1 instead. Both are elliptic
          curves. See the{" "}
          <a
            href="https://github.com/coinbase/smart-wallet"
            target="_blank"
            rel="noopener noreferrer"
          >
            Coinbase smart-wallet repository
          </a>
          . Once that account is deployed, the passkey&rsquo;s public key is in
          the contract&rsquo;s data, so it is visible onchain. Visible does not
          mean broken.
        </p>
        <p>
          Networks that want to check these passkey signatures cheaply can use{" "}
          <a
            href="https://github.com/ethereum/RIPs/blob/master/RIPS/rip-7212.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            RIP-7212
          </a>
          , a precompile for secp256r1. That makes passkeys practical. It does
          not make them post-quantum.
        </p>
        <div className="callout good">
          <p>
            <strong>The useful difference.</strong> A plain account — an EOA,
            where one key <em>is</em> the account — cannot change its signature
            scheme without moving to a new address. Many smart wallets can.
            Safe accounts can add, remove, or replace owners when the current
            owners agree (
            <a
              href="https://docs.safe.global"
              target="_blank"
              rel="noopener noreferrer"
            >
              Safe&rsquo;s documentation
            </a>
            ). Some wallets are also written so the program itself can be
            upgraded, but only by whoever that contract already trusts to
            approve an upgrade. Coinbase&rsquo;s wallet is built as an
            upgradeable contract; that is not the same as &ldquo;you can switch
            it to a quantum-safe signature today.&rdquo; An immutable contract
            cannot change its rules at all. Post-quantum signers are a plan for
            when the networks and the wallets support them, not a finished
            migration.
          </p>
        </div>
      </section>

      <section className="content-section" id="deploy-first">
        <h2>Should I fund a smart wallet before it exists onchain?</h2>
        <p>
          For anything you would be upset to lose, deploy it first, then send
          the funds. This is a long-term precaution, not an emergency, and{" "}
          <strong>nothing needs to move today</strong> because of it.
        </p>
        <p>
          Some wallets compute their address before the program is deployed.
          Ethereum&rsquo;s{" "}
          <a
            href="https://eips.ethereum.org/EIPS/eip-1014"
            target="_blank"
            rel="noopener noreferrer"
          >
            CREATE2
          </a>{" "}
          (EIP-1014) makes that address predictable from the code and a salt,
          so people can send funds to it early. That not-yet-deployed address
          is called <strong>counterfactual</strong>: the address is real, the
          contract is not onchain yet.
        </p>
        <p>
          An Ethereum address is 20 bytes — 160 bits. Finding two different
          pieces of code that land on the same address is a{" "}
          <strong>collision</strong> search. In{" "}
          <a
            href="https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356"
            target="_blank"
            rel="noopener noreferrer"
          >
            a 2021 Ethereum Research post
          </a>
          , Vitalik Buterin walked through what fails if that search becomes
          cheap. A contract already onchain is not the case he flagged
          (provided it cannot be wiped and replaced). A not-yet-created
          multisig is: someone who helps choose the signers could search for
          different code that deploys to the same address and takes the funds.
          His simple habit was to deploy the address before it receives funds.
          He also noted that even a classical collision on today&rsquo;s
          160-bit addresses is an enormous search (on the order of 2<sup>80</sup>{" "}
          tries), not something a laptop does.
        </p>
        <p>
          In December 2026 he returned to the same limit while discussing
          hashes that Ethereum might want to keep for a century. On{" "}
          <a
            href="https://ethresear.ch/t/sha3-384-vs-shake256-384-and-40b-vs-48b-for-100-year-ethereum-state-trees-sponge-cliffs-evm-spill-and-benchmarks/26397"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ethereum Research
          </a>{" "}
          he wrote that 20-byte addresses force a choice: lengthen them, or
          accept collisions and stop relying on applications that need
          collision resistance. That choice has not been made. Quantum search
          does not break hashes the way Shor&rsquo;s algorithm breaks elliptic
          curves. It can make collision search cheaper (a quadratic speedup).
          Researchers on that thread describe the quantum collision cost of a
          160-bit address as much lower than the classical one. That is a
          long-term design risk, not a break that is happening now. Exposed
          does not mean broken, and an undeployed address is not &ldquo;already
          stolen.&rdquo;
        </p>
        <div className="callout good">
          <p>
            <strong>The habit:</strong> deploy the smart wallet or multisig
            onchain before you send meaningful funds, then check that code is
            actually there. The{" "}
            <Link href="/">quick check</Link> reads whether code exists at an
            address. No code means it is not a deployed contract yet — it might
            be an ordinary fresh account, or a counterfactual wallet still
            waiting. Code present means a program is there. The check does not
            read that program to prove it is the wallet you expect. For a large
            balance, confirm the deployment in a block explorer you open from
            your own bookmark.
          </p>
        </div>
      </section>

      <section className="content-section" id="hardware">
        <h2>Do hardware wallets stop quantum computers?</h2>
        <p>
          They stop a different problem. A <strong>hardware wallet</strong> is
          a small device that holds keys and signs transactions, so malware on
          your computer has a harder time stealing the key or tricking you.
          Ledger and Trezor are two makers people already know. That protection
          is real. It does not change the signature math. These devices sign
          with elliptic curves. If an address has sent a transaction, its
          public key is onchain whether the private key lives on a phone, a
          piece of paper, or a hardware device.{" "}
          <strong>Exposed does not mean broken</strong>, and it does not mean
          you should type a seed phrase anywhere to &ldquo;fix&rdquo; it.
        </p>
        <p>
          When networks support quantum-safe accounts, moving will likely mean
          two steps: a firmware or app update from the vendor, and a new
          account type the chain actually accepts. Both are plans until those
          updates and the network changes exist. Do not treat a product
          announcement as a finished migration.
        </p>
        <h3>What the vendors have actually published</h3>
        <p>
          Check claims like these only on the vendor&rsquo;s own site, opened
          from a bookmark or typed by you. A post, email, or &ldquo;updated
          firmware&rdquo; from anywhere else is not that source.
        </p>
        <ul>
          <li>
            <strong>Trezor, about the Safe 7.</strong> Trezor says this model
            uses post-quantum signatures for the device itself: SLH-DSA-128 (
            <a
              href="https://csrc.nist.gov/pubs/fips/205/final"
              target="_blank"
              rel="noopener noreferrer"
            >
              NIST FIPS 205
            </a>
            ) to verify firmware at boot, and ML-DSA-44 (
            <a
              href="https://csrc.nist.gov/pubs/fips/204/final"
              target="_blank"
              rel="noopener noreferrer"
            >
              NIST FIPS 204
            </a>
            ) for a device certificate. Trezor&rsquo;s own guide says a
            quantum-ready device{" "}
            <strong>
              does not protect your assets from quantum computers at this time
            </strong>
            , because the blockchains have not upgraded, and that the device is
            not guaranteed to support every future standard. Read{" "}
            <a
              href="https://trezor.io/guides/trezor-devices/trezor-fundamentals/what-does-quantum-ready-mean"
              target="_blank"
              rel="noopener noreferrer"
            >
              &ldquo;What does quantum-ready mean?&rdquo;
            </a>{" "}
            and{" "}
            <a
              href="https://trezor.io/guides/trezor-devices/trezor-safe-7/going-quantum-our-choices-for-trezor-safe-7-s-quantum-readiness"
              target="_blank"
              rel="noopener noreferrer"
            >
              their note on those algorithm choices
            </a>
            . This is a description of what they published, not a
            recommendation to buy anything.
          </li>
          <li>
            <strong>Ledger.</strong> In a December 2026 post, Ledger describes
            preparation, not a completed switch for your coins. They say
            current devices have no post-quantum accelerator in the secure
            element, that ML-KEM and ML-DSA exist as experimental building
            blocks in their SDK, and that a later product (Ledger Atom) is
            planned for 2027 with hardware support. Those dates are the
            vendor&rsquo;s targets. See{" "}
            <a
              href="https://www.ledger.com/blog-preparing-post-quantum-cryptography"
              target="_blank"
              rel="noopener noreferrer"
            >
              &ldquo;What Ledger is doing to prepare&rdquo;
            </a>
            .
          </li>
        </ul>
        <div className="callout danger">
          <p>
            <strong>
              Never type a seed phrase into a website, including this one.
            </strong>{" "}
            A real vendor update does not ask for your seed phrase in a
            browser, an email, or a chat. Beware of fake &ldquo;quantum
            upgrade&rdquo; firmware, apps, and messages. If someone rushes you,
            it is the scam described in the{" "}
            <Link href="/safety/">safety guide</Link>, wearing a new headline.
          </p>
        </div>
        <h3>Using a hardware wallet with a smart wallet</h3>
        <p>
          A hardware wallet can be one signer on a smart wallet such as a Safe.
          The device holds that signer&rsquo;s key. The smart wallet&rsquo;s
          program decides how many signers must agree, and — when the account
          allows it — owners can be changed later without moving the funds. You
          still run the <Link href="/">quick check</Link> on each signer
          address. The hardware device does not make an exposed signer key
          quantum-safe, and the smart wallet does not either, until its
          signature rules actually change.
        </p>
      </section>

      <section className="content-section" id="elsewhere">
        <h2>Could my key be visible somewhere else?</h2>
        <p>
          The quick check only looks at two networks: Ethereum and Base.
        </p>
        <p>
          If it says your key is not visible, this address has not sent a
          transaction on those two. The check does not look at every place
          this wallet may have been used. That is okay.{" "}
          <strong>Exposed does not mean broken.</strong> There is no rush.
        </p>
        <p>
          Think of your address as a mailbox number. People can see the
          number. The key that opens the mailbox stays hidden until you use
          the wallet in a way that shows the key. Sending on Ethereum or Base
          is one way. It is not the only way.
        </p>
        <h3>Other networks</h3>
        <p>
          The same wallet address often works on other networks too. Examples
          are Arbitrum, Optimism, Polygon, BNB Chain, and Avalanche. If you
          sent a transaction on one of those, the key is already visible.
          That is normal for a wallet you have used. Nothing is broken.
        </p>
        <h3>Messages and approvals you signed</h3>
        <p>
          Signing can show the key too, even if you never sent a transaction.
          A signature is like a stamp with your name pressed into it. Anyone
          who has that stamp can work out the public key.{" "}
          <a
            href="https://ethereum.org/developers/docs/accounts/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ethereum&rsquo;s account guide
          </a>{" "}
          says other people can take a signature and derive the public key
          from it. That does not let them take your funds today.
        </p>
        <p>
          On the network, a tool named{" "}
          <a
            href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions"
            target="_blank"
            rel="noopener noreferrer"
          >
            ecrecover
          </a>{" "}
          uses the signature to recover the address that belongs to that
          public key.
        </p>
        <p>You might have signed without noticing. Common examples:</p>
        <ul>
          <li>
            Logging in with &ldquo;Sign in with Ethereum.&rdquo; That is a
            signed message, described in{" "}
            <a
              href="https://eips.ethereum.org/EIPS/eip-4361"
              target="_blank"
              rel="noopener noreferrer"
            >
              EIP-4361
            </a>
            .
          </li>
          <li>
            Approving a token with a signed &ldquo;permit&rdquo; (
            <a
              href="https://eips.ethereum.org/EIPS/eip-2612"
              target="_blank"
              rel="noopener noreferrer"
            >
              EIP-2612
            </a>
            ). The permit uses the token&rsquo;s own counter, not the
            &ldquo;transactions sent&rdquo; counter this check reads. Someone
            else can submit it. Your address can still look unused.
          </li>
          <li>
            A Permit2 signature.{" "}
            <a
              href="https://docs.uniswap.org/contracts/permit2/overview"
              target="_blank"
              rel="noopener noreferrer"
            >
              Permit2
            </a>{" "}
            is a contract many apps use so you can approve spending with a
            signature. That signature can show the key, even before anyone
            uses it on a network.
          </li>
        </ul>
        <div className="callout good">
          <p>
            You do not need to remember these names. If this wallet has signed
            something, or has been used on another network, the key may
            already be visible. That is okay. Nothing is broken, and there is
            no rush. This site will never ask for your seed phrase or private
            key. You do not need either one to learn this.
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>Where to go next</h2>
        <ul>
          <li>
            <Link href="/">Check an address</Link> — read-only, on Ethereum and
            Base only. A quiet result there does not cover every network.
          </li>
          <li>
            <Link href="/paths/keep-me-safe/">Keep me safe meanwhile</Link> —
            habits for waiting, including deploying before you fund.
          </li>
          <li>
            <Link href="/safety/">Safety guide</Link> — how to tell a real
            migration from a fake one.
          </li>
        </ul>
      </section>
    </article>
  );
}
