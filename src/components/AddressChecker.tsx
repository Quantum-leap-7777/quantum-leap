"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Explainer } from "@/components/Explainer";
import { getAddressFromQuery, resultToAgentJson } from "@/lib/agent";
import { makeChainReaders, resolveEnsName } from "@/lib/chains";
import {
  CHAIN_LABELS,
  checkAddress,
  parseInput,
  type AccountKind,
  type CheckResult,
  type ChainStatus,
} from "@/lib/check";
import { SAMPLE_CHECKS, type SampleCheck } from "@/lib/samples";
import { FRESH_CHAIN_BADGE, FRESH_VERDICT } from "@/lib/verdictCopy";

type CheckerState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | {
      phase: "done";
      result: CheckResult;
      ensName?: string;
      input: string;
      checkedAt: string;
    };

export function AddressChecker({
  onResult,
}: {
  /** Called with the verdict after a successful read-only check. */
  onResult?: (kind: AccountKind) => void;
} = {}) {
  const [input, setInput] = useState("");
  const [state, setState] = useState<CheckerState>({ phase: "idle" });
  const [activeSample, setActiveSample] = useState<SampleCheck | null>(null);

  useEffect(() => {
    // Static export has no server request object. The query string is read
    // once in the browser so /?address=<addr-or-ens> runs the check on open.
    const fromQuery = getAddressFromQuery(window.location.search);
    if (!fromQuery) return;
    setInput(fromQuery);
    void runCheck(fromQuery);
    // runCheck is stable for this mount: it only calls setState and imports.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runCheck(raw: string) {
    const parsed = parseInput(raw);
    if (parsed.type === "empty") {
      setState({
        phase: "error",
        message: "Paste a public address or ENS name first.",
      });
      return;
    }
    if (parsed.type === "invalid") {
      setState({ phase: "error", message: parsed.reason });
      return;
    }

    setState({ phase: "loading" });
    try {
      let address: `0x${string}`;
      let ensName: string | undefined;
      if (parsed.type === "ens") {
        const resolved = await resolveEnsName(parsed.name);
        if (!resolved) {
          setState({
            phase: "error",
            message: `We couldn't find an address for "${parsed.name}". Check the spelling, or paste the 0x address instead.`,
          });
          return;
        }
        address = resolved;
        ensName = parsed.name;
      } else {
        address = parsed.address;
      }

      const result = await checkAddress(address, makeChainReaders());
      if (result.overall === "unknown") {
        setState({
          phase: "error",
          message:
            "We couldn't reach the public networks right now. Nothing is wrong with your address — please try again in a moment.",
        });
        return;
      }
      setState({
        phase: "done",
        result,
        ensName,
        input: raw.trim(),
        checkedAt: new Date().toISOString(),
      });
      onResult?.(result.overall);
    } catch {
      setState({
        phase: "error",
        message:
          "Something went wrong while checking. Nothing is wrong with your address — please try again in a moment.",
      });
    }
  }

  const loading = state.phase === "loading";

  return (
    <div className="card checker-card">
      <h2 id="check-heading">Check an address</h2>
      <p className="section-intro">
        Paste any public address (or ENS name). We look only at Ethereum and
        Base. The check is <strong>read-only</strong>: no wallet connection,
        no signing, and we never ask for a seed phrase or private key.
      </p>
      <form
        className="checker-form"
        data-agent-role="check-form"
        onSubmit={(event) => {
          event.preventDefault();
          setActiveSample(null);
          void runCheck(input);
        }}
      >
        <label className="visually-hidden" htmlFor="address-input">
          Public address or ENS name
        </label>
        <input
          id="address-input"
          data-agent-role="address-input"
          className="checker-input"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="0x… or yourname.eth"
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            setActiveSample(null);
          }}
        />
        <button
          className="button"
          type="submit"
          data-agent-role="check-submit"
          disabled={loading}
        >
          {loading ? "Checking…" : "Check"}
        </button>
      </form>

      <div className="checker-samples">
        <p className="checker-samples-label">
          Not sure yet? Test it on a real public example first — nothing
          connects to your wallet:
        </p>
        <div className="checker-samples-row">
          {SAMPLE_CHECKS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-chip"
              data-agent-role="sample-check"
              data-sample-id={sample.id}
              disabled={loading}
              onClick={() => {
                setActiveSample(sample);
                setInput(sample.value);
                void runCheck(sample.value);
              }}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <p className="checker-note">
        We look up two public facts on Ethereum mainnet and Base: how many
        transactions the address has sent, and whether it holds smart-contract
        code. That&rsquo;s all.
      </p>

      <div aria-live="polite">
        {state.phase === "error" && (
          <p className="checker-error" role="alert">
            {state.message}
          </p>
        )}
        {(loading || state.phase === "done") && activeSample && (
          <p className="sample-note" role="note">
            <strong>Public example:</strong> you&rsquo;re checking{" "}
            {activeSample.description}. This is the same read-only check
            you can run on any address — nothing here is connected to your
            wallet.
          </p>
        )}
        {state.phase === "done" && (
          <ResultPanel
            result={state.result}
            ensName={state.ensName}
            input={state.input}
            checkedAt={state.checkedAt}
          />
        )}
      </div>
    </div>
  );
}

const HEADLINES = {
  fresh: {
    className: "kind-fresh",
    title: FRESH_VERDICT.title,
    summary: FRESH_VERDICT.summary,
  },
  "exposed-eoa": {
    className: "kind-exposed",
    title: "This address has sent transactions, so its key is public",
    summary:
      "That's completely normal — it's true of nearly every active wallet, and it does not mean anything is broken. It simply means this address is the kind that will eventually want to move to a quantum-safe account, once the tools exist.",
  },
  contract: {
    className: "kind-contract",
    title: "This is a smart contract account",
    summary:
      "There's a program at this address — for example a Safe or another smart wallet — rather than a single key. Its quantum-readiness depends on the keys of the people who control it (its owners or signers), not on the address itself.",
  },
} as const;

function ResultPanel({
  result,
  ensName,
  input,
  checkedAt,
}: {
  result: CheckResult;
  ensName?: string;
  input: string;
  checkedAt: string;
}) {
  if (result.overall === "unknown") return null;
  const headline = HEADLINES[result.overall];
  const delegated = result.chains.some((c) => c.ok && c.isDelegatedEoa);

  return (
    <section
      className={`result ${headline.className}`}
      aria-label="Check result"
      data-agent-role="check-result"
      data-verdict={result.overall}
    >
      <div className="result-headline">
        <ResultIcon kind={result.overall} />
        <div>
          <h3 data-agent-role="verdict">{headline.title}</h3>
          <p>{headline.summary}</p>
        </div>
      </div>
      <div className="result-body">
        <p className="result-address">
          {ensName ? `${ensName} → ` : ""}
          {result.address}
        </p>

        {result.overall === "contract" ? (
          <>
          <Explainer question="What does “smart contract account” mean?">
            <p>
              Instead of one key, this account is a small program stored on the
              blockchain. The program decides who can approve payments — often
              a team where, say, 2 of 3 people must agree (a
              &ldquo;multisig&rdquo;, like Safe), or one person with extra
              safety rules. Because the program can usually swap its approved
              keys without moving any funds, these wallets may have an easier
              path to quantum-safe keys later.
            </p>
          </Explainer>
          <Explainer question="Is a passkey or smart wallet quantum-safe?">
            <p>
              Not by itself. A <strong>passkey</strong> is a login your device
              stores, but the usual one (WebAuthn&rsquo;s ES256) is still an
              elliptic-curve signature on a curve called P-256, also known as
              secp256r1. That is the same family of math a future quantum
              computer could threaten — a different curve from a normal
              Ethereum key, not a quantum-safe one. A smart wallet that uses a
              passkey, such as Coinbase&rsquo;s, is therefore not automatically
              quantum-safe. <strong>Exposed does not mean broken.</strong>
            </p>
            <p>
              The useful difference is flexibility. Many smart wallets can
              later change signers, add a module, or upgrade how they check
              signatures, without moving the funds. A plain account cannot. Not
              every contract is upgradeable, and post-quantum signers are a
              plan, not something you can finish today.{" "}
              <Link href="/faq/#passkeys">Read the plain-language explanation</Link>.
            </p>
          </Explainer>
          </>
        ) : (
          <Explainer question="What does “public key” mean?">
            <p>
              Think of your wallet as a mailbox. The <strong>public key</strong>{" "}
              is like the mailbox&rsquo;s number — anyone can see it and drop
              things in. The <strong>private key</strong> (the thing your seed
              phrase guards) is the only key that opens the box. Your address
              is a shortened fingerprint of the public key. The full public
              key can show up when the address sends a transaction, when it
              signs a message, or when you use the same wallet on another
              network. Knowing a public key doesn&rsquo;t let anyone take
              anything today. The quantum-safe switch is about keeping it that
              way far into the future.
            </p>
          </Explainer>
        )}

        {result.overall === "fresh" && (
          <Explainer question="Could my key be visible somewhere else?">
            <p>
              Yes, it might, and that is okay. This check only looks at
              Ethereum and Base. If you used this same wallet on another
              network, or signed a message or an approval, the key may already
              be visible. <strong>Exposed does not mean broken.</strong> There
              is no rush.{" "}
              <Link href="/faq/#elsewhere">Read the plain-language note</Link>.
            </p>
          </Explainer>
        )}

        <h4>What we found, chain by chain</h4>
        <div className="chain-rows">
          {result.chains.map((chain) => (
            <ChainRow key={chain.chain} status={chain} />
          ))}
        </div>
        <Explainer question="What is this “transactions sent” number?">
          <p>
            Every account has a public counter of how many transactions it has
            sent — technically called its &ldquo;nonce&rdquo;. We read that
            counter (and nothing else) because it answers one question: has
            this address ever signed and sent anything? Zero means never, so
            the key is still hidden. One or more means yes, so the public key
            is visible onchain.
          </p>
        </Explainer>

        {delegated && (
          <>
            <p>
              This address uses a newer feature (EIP-7702) that lets a regular
              wallet borrow smart-account abilities. It is still a regular
              wallet, and because turning that feature on publishes a
              signature, its key counts as exposed.
            </p>
            <Explainer question="What is EIP-7702?">
              <p>
                EIP-7702 is a 2025 Ethereum upgrade that lets a regular wallet
                temporarily borrow smart-wallet conveniences — like doing
                several steps in one go, or letting an app cover the network
                fee. Many wallets switch it on automatically, so it&rsquo;s
                common and not a problem. One side effect: turning it on
                publishes a signature, which reveals the wallet&rsquo;s public
                key — the same thing sending a first transaction would do.
              </p>
            </Explainer>
          </>
        )}

        <h4>What this means for you</h4>
        <WhatItMeans kind={result.overall} />

        <div className="reassurance">
          <strong>Exposed does not mean broken.</strong> No computer that
          exists today can take funds from an exposed address, and{" "}
          <strong>no action is needed today</strong>. When real migration tools
          arrive they will be announced by official sources — never by a DM, a
          popup, or anyone asking for your seed phrase.{" "}
          <Link href="/safety/">Read the safety guide</Link>.
        </div>
        <MachineJson
          result={result}
          input={input}
          ensName={ensName}
          checkedAt={checkedAt}
        />
      </div>
    </section>
  );
}

function MachineJson({
  result,
  input,
  ensName,
  checkedAt,
}: {
  result: CheckResult;
  input: string;
  ensName?: string;
  checkedAt: string;
}) {
  const text = JSON.stringify(
    resultToAgentJson(result, { input, ensName, now: new Date(checkedAt) }),
    null,
    2,
  );
  const [copied, setCopied] = useState(false);

  return (
    <details className="machine-json" data-agent-role="machine-json">
      <summary>Machine-readable JSON</summary>
      <div className="machine-json-body">
        <p>
          The same result, as stable JSON for scripts and agents. It contains
          no secrets.
        </p>
        <button
          type="button"
          className="button secondary"
          data-agent-role="copy-json"
          onClick={() => {
            void navigator.clipboard.writeText(text).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          {copied ? "Copied" : "Copy JSON"}
        </button>
        <pre data-agent-role="result-json">
          <code>{text}</code>
        </pre>
      </div>
    </details>
  );
}

function WhatItMeans({ kind }: { kind: "fresh" | "exposed-eoa" | "contract" }) {
  if (kind === "fresh") {
    return (
      <ul>
        <li>
          You can keep <strong>receiving</strong> funds here. On Ethereum and
          Base, sending the first transaction is what would show the key.
        </li>
        <li>
          This check does not look at other networks, or at messages and
          approvals you signed. If you have done those, the key may already be
          visible. That is okay.{" "}
          <Link href="/faq/#elsewhere">Why that can happen</Link>.
        </li>
        <li>
          See{" "}
          <Link href="/paths/keep-me-safe/">
            &ldquo;keep me safe meanwhile&rdquo;
          </Link>{" "}
          for simple habits while you wait. There is no rush.
        </li>
      </ul>
    );
  }
  if (kind === "exposed-eoa") {
    return (
      <ul>
        <li>
          <strong>Nothing to do right now.</strong> Today&rsquo;s computers
          can&rsquo;t derive your private key from a public key; the move to
          quantum-safe accounts is preparation for the future, not an
          emergency.
        </li>
        <li>
          When migration tools go live (wizard targeted for 2027), an address
          like this is exactly what they&rsquo;re for —{" "}
          <Link href="/paths/">see the paths</Link>.
        </li>
        <li>
          Meanwhile, you could receive new long-term savings at a fresh address
          that never sends, keeping its key hidden —{" "}
          <Link href="/paths/keep-me-safe/">here&rsquo;s how</Link>.
        </li>
      </ul>
    );
  }
  return (
    <ul>
      <li>
        A smart contract account (like a Safe) is controlled by its{" "}
        <strong>owners&rsquo; keys</strong>. Run this same check on each owner
        or signer address to see their exposure.
      </li>
      <li>
        A passkey or smart wallet is <strong>not automatically quantum-safe</strong>.
        Passkeys still sign with elliptic-curve math. The upside is that many
        of these accounts can change signers later without moving funds, which
        a plain account cannot. Exposed does not mean broken.{" "}
        <Link href="/faq/#passkeys">What that means</Link>.
      </li>
      <li>
        Many smart accounts can <strong>rotate or upgrade keys</strong> without
        moving funds, which may make their migration easier when post-quantum
        signers arrive.
      </li>
      <li>
        Managing contracts or a multisig for a team? The{" "}
        <Link href="/paths/organizations/">organization path</Link> (coming
        soon) will scan signers and admin keys in one go.
      </li>
    </ul>
  );
}

function ChainRow({ status }: { status: ChainStatus }) {
  const name = CHAIN_LABELS[status.chain];
  if (!status.ok) {
    return (
      <div className="chain-row">
        <span className="chain-name">{name}</span>
        <span className="chain-badge error">Check failed</span>
        <span className="chain-detail">
          We couldn&rsquo;t reach this network — try again in a moment.
        </span>
      </div>
    );
  }
  const badge =
    status.kind === "contract" ? (
      <span className="chain-badge contract">Smart contract</span>
    ) : status.kind === "exposed-eoa" ? (
      <span className="chain-badge exposed">Key exposed</span>
    ) : (
      <span className="chain-badge fresh">{FRESH_CHAIN_BADGE}</span>
    );
  const detail =
    status.kind === "contract"
      ? "Smart-contract code lives at this address."
      : status.nonce > 0
        ? `Has sent ${status.nonce.toLocaleString()} transaction${status.nonce === 1 ? "" : "s"}.`
        : status.isDelegatedEoa
          ? "No transactions sent, but an EIP-7702 delegation is active."
          : "Has never sent a transaction.";
  return (
    <div className="chain-row">
      <span className="chain-name">{name}</span>
      {badge}
      <span className="chain-detail">{detail}</span>
    </div>
  );
}

function ResultIcon({ kind }: { kind: "fresh" | "exposed-eoa" | "contract" }) {
  const common = {
    width: 28,
    height: 28,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (kind === "fresh") {
    return (
      <svg {...common}>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M9.5 15.5l2 2 3.5-4" />
      </svg>
    );
  }
  if (kind === "exposed-eoa") {
    return (
      <svg {...common}>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 7.6-1.4" />
        <path d="M12 14v3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 12h8M8 8h8M8 16h5" />
    </svg>
  );
}
