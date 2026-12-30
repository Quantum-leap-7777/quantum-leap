"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Explainer } from "@/components/Explainer";
import { KeepLabels } from "@/i18n/keepLabels";
import { RichText } from "@/i18n/RichText";
import { useMessages } from "@/i18n/MessagesProvider";
import type { CheckerCopy } from "@/i18n/slices";
import { dirFor, pathForLocale } from "@/i18n/locales";
import { getAddressFromQuery, resultToAgentJson } from "@/lib/agent";
import { ensArrowForDir } from "@/lib/ensArrow";
import {
  CHAIN_LABELS,
  checkAddress,
  type AccountKind,
  type CheckResult,
  type ChainStatus,
} from "@/lib/check";
import { planCheck, urlWithoutAddressParam } from "@/lib/checkPlan";
import { loadChains } from "@/lib/loadChains";
import { SAMPLE_CHECKS, type SampleCheck } from "@/lib/samples";
import { attemptCopy, copyButtonLabel } from "@/lib/copyText";
import { FRESH_CHAIN_BADGE } from "@/lib/verdictCopy";

const CheckerCopyContext = createContext<CheckerCopy | null>(null);

/** Start downloading the read-only RPC client as soon as the field is used. */
function warmChecker() {
  void loadChains();
}

function useCopy(): CheckerCopy & { locale: ReturnType<typeof useMessages>["locale"] } {
  const value = useContext(CheckerCopyContext);
  if (!value) throw new Error("AddressChecker is missing its copy");
  const { locale } = useMessages();
  return { locale, ...value };
}

/** English wallet terms stay left-to-right inside an Arabic sentence. */
function SecretBits({ text }: { text: string }) {
  const { locale } = useMessages();
  const parts = text.split(
    /(助记词（seed phrase）|私钥（private key）|助记词 \(seed phrase\)|私钥 \(private key\)|\(seed phrase\)|\(private key\)|（seed phrase）|（private key）)/,
  );
  const kept = new Set([
    "助记词（seed phrase）",
    "私钥（private key）",
    "助记词 (seed phrase)",
    "私钥 (private key)",
    "(seed phrase)",
    "(private key)",
    "（seed phrase）",
    "（private key）",
  ]);
  return (
    <>
      {parts.map((part, index) =>
        kept.has(part) ? (
          locale === "zh" ? (
            <span key={index} className="keep-label">
              {part}
            </span>
          ) : (
            <bdi key={index} dir="ltr">
              {part}
            </bdi>
          )
        ) : locale === "zh" ? (
          part
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function SecretLine({ text }: { text: string }) {
  const chunks = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {chunks.map((chunk, index) => {
        if (chunk === "") return null;
        const strong = chunk.startsWith("**") && chunk.endsWith("**") && chunk.length >= 4;
        const inner = strong ? chunk.slice(2, -2) : chunk;
        const body = <SecretBits text={inner} />;
        return strong ? <strong key={index}>{body}</strong> : <span key={index}>{body}</span>;
      })}
    </>
  );
}

/** Host names stay left-to-right inside an Arabic sentence, and do not break mid-name. */
function ServiceNote({
  template,
  ethHost,
  baseHost,
}: {
  template: string;
  ethHost: string;
  baseHost: string;
}) {
  const parts = template.split(/(\{ethHost\}|\{baseHost\})/);
  return (
    <p className="checker-services">
      {parts.map((part, index) => {
        if (part !== "{ethHost}" && part !== "{baseHost}") return <span key={index}>{part}</span>;
        return (
          <bdi key={index} dir="ltr">
            {part === "{ethHost}" ? ethHost : baseHost}
          </bdi>
        );
      })}
    </p>
  );
}

type CheckerState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "secret" }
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
  checker,
  samples,
  ethHost,
  baseHost,
}: {
  /** Called with the verdict after a successful read-only check. */
  onResult?: (kind: AccountKind) => void;
} & CheckerCopy) {
  return (
    <CheckerCopyContext.Provider value={{ checker, samples, ethHost, baseHost }}>
      <CheckerForm onResult={onResult} />
    </CheckerCopyContext.Provider>
  );
}

function CheckerForm({
  onResult,
}: {
  onResult?: (kind: AccountKind) => void;
}) {
  const [input, setInput] = useState("");
  const [state, setState] = useState<CheckerState>({ phase: "idle" });
  const [activeSample, setActiveSample] = useState<SampleCheck | null>(null);
  const { locale, checker: copy, samples, ethHost, baseHost } = useCopy();

  useEffect(() => {
    // Static export has no server request object. The query string is read
    // once in the browser so /?address=<addr-or-ens> runs the check on open.
    // A secret in that link is refused inside runCheck and removed from the URL.
    const fromQuery = getAddressFromQuery(window.location.search);
    if (!fromQuery) return;
    void runCheck(fromQuery, { fromQuery: true });
    // runCheck is stable for this mount: it only calls setState and imports.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runCheck(raw: string, options?: { fromQuery?: boolean }) {
    // The word list loads with the check, not with the first paint.
    const { looksLikeSecret } = await import("@/lib/secrets");
    const plan = planCheck(raw, looksLikeSecret);
    if (plan.action === "refuse") {
      setInput("");
      setActiveSample(null);
      setState({ phase: "secret" });
      const next = urlWithoutAddressParam(window.location.href);
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (next !== current) window.history.replaceState(window.history.state, "", next);
      return;
    }
    if (options?.fromQuery) setInput(raw.trim());
    if (plan.action === "empty") {
      setState({ phase: "error", message: copy.errorEmpty });
      return;
    }
    if (plan.action === "invalid") {
      setState({
        phase: "error",
        message: plan.badAddress ? copy.errorBadAddress : copy.errorInvalid,
      });
      return;
    }

    setState({ phase: "loading" });
    try {
      const { makeChainReaders, resolveEnsName } = await loadChains();
      let address: `0x${string}`;
      let ensName: string | undefined;
      if (plan.kind === "ens") {
        const resolved = await resolveEnsName(plan.name);
        if (!resolved) {
          setState({ phase: "error", message: copy.errorEns });
          return;
        }
        address = resolved;
        ensName = plan.name;
      } else {
        address = plan.address;
      }

      const result = await checkAddress(address, makeChainReaders());
      if (result.overall === "unknown") {
        setState({ phase: "error", message: copy.errorUnknown });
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
        message: copy.errorUnknown,
      });
    }
  }

  const loading = state.phase === "loading";

  return (
    <div className="card checker-card">
      <h2 id="check-heading">{copy.title}</h2>
      <p className="section-intro">
        <RichText locale={locale} text={copy.intro} />
      </p>
      <ServiceNote template={copy.rpcNote} ethHost={ethHost} baseHost={baseHost} />
      <noscript>
        <p className="checker-noscript">{copy.noscript}</p>
      </noscript>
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
          {copy.label}
        </label>
        <input
          id="address-input"
          data-agent-role="address-input"
          className="checker-input"
          dir="ltr"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={copy.placeholder}
          value={input}
          onFocus={warmChecker}
          onPointerDown={warmChecker}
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
          onFocus={warmChecker}
          onPointerDown={warmChecker}
        >
          {loading ? copy.working : copy.submit}
        </button>
      </form>

      {state.phase === "secret" && (
        <div className="callout danger checker-secret" role="alert" data-agent-role="secret-warning">
          <h3>
            <SecretLine text={copy.secretTitle} />
          </h3>
          <p>
            <SecretLine text={copy.secretBody} />
          </p>
          <p>
            <a href={pathForLocale("/help/#recovery-words", locale)}>
              <SecretLine text={copy.secretLink} />
            </a>
          </p>
        </div>
      )}

      <div className="checker-samples">
        <p className="checker-samples-label">{copy.sampleLead}</p>
        <div className="checker-samples-row">
          {SAMPLE_CHECKS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-chip"
              data-agent-role="sample-check"
              data-sample-id={sample.id}
              disabled={loading}
              onFocus={warmChecker}
              onPointerDown={warmChecker}
              onClick={() => {
                setActiveSample(sample);
                setInput(sample.value);
                void runCheck(sample.value);
              }}
            >
              {samples[sample.id === "safe" ? "contract" : sample.id === "exposed" ? "exposed" : "fresh"].label}
            </button>
          ))}
        </div>
      </div>

      <p className="checker-note">{copy.note}</p>

      <div aria-live="polite">
        {state.phase === "error" && (
          <p className="checker-error" role="alert">
            {state.message}
          </p>
        )}
        {(loading || state.phase === "done") && activeSample && (
          <p className="sample-note" role="note">
            <KeepLabels
              locale={locale}
              text={copy.sampleNote.replace(
                "{description}",
                samples[
                  activeSample.id === "safe"
                    ? "contract"
                    : activeSample.id === "exposed"
                      ? "exposed"
                      : "fresh"
                ].description,
              )}
            />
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

const HEADLINE_CLASS = {
  fresh: "kind-fresh",
  "exposed-eoa": "kind-exposed",
  contract: "kind-contract",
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
  const { locale, checker: copy } = useCopy();
  const headlineClass = HEADLINE_CLASS[result.overall];
  const delegated = result.chains.some((c) => c.ok && c.isDelegatedEoa);

  return (
    <section
      className={`result ${headlineClass}`}
      aria-label={copy.meaning}
      data-agent-role="check-result"
      data-verdict={result.overall}
    >
      <div className="result-headline">
        <ResultIcon kind={result.overall} />
        <div>
          <h3 data-agent-role="verdict">
            <KeepLabels locale={locale} text={copy.resultTitle[result.overall]} />
          </h3>
          <p>
            <RichText locale={locale} text={copy.resultBody[result.overall]} />
          </p>
        </div>
      </div>
      <div className="result-body">
        <p className="result-address" dir={dirFor(locale)}>
          {ensName ? (
            <>
              <bdi className="result-ens-name">{ensName}</bdi>{" "}
              <span className="result-ens-arrow">{ensArrowForDir(dirFor(locale))}</span>{" "}
              <bdi className="result-ens-address" dir="ltr">
                {result.address}
              </bdi>
            </>
          ) : (
            result.address
          )}
        </p>

        <Explainer
          question={
            result.overall === "fresh"
              ? copy.explainerFreshTitle
              : result.overall === "contract"
                ? copy.explainerContractTitle
                : copy.explainerExposedTitle
          }
        >
          <p>
            <RichText
              locale={locale}
              text={
                result.overall === "fresh"
                  ? copy.explainerFresh
                  : result.overall === "contract"
                    ? copy.explainerContract
                    : copy.explainerExposed
              }
            />
          </p>
        </Explainer>

        <h4>{copy.chains}</h4>
        <div className="chain-rows">
          {result.chains.map((chain) => (
            <ChainRow key={chain.chain} status={chain} />
          ))}
        </div>

        {delegated ? <p>{copy.delegatedNote}</p> : null}

        <h4>{copy.meansTitle}</h4>
        <div className="reassurance">
          <p>
            <RichText locale={locale} text={copy.reassurance} />
          </p>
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
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const { checker: copy } = useCopy();

  return (
    <details className="machine-json" data-agent-role="machine-json">
      <summary>{copy.jsonTitle}</summary>
      <div className="machine-json-body">
        <p>{copy.jsonNote}</p>
        <button
          type="button"
          className="button secondary"
          data-agent-role="copy-json"
          onClick={() => {
            void attemptCopy(text).then(setCopyState);
          }}
        >
          {copyButtonLabel(copyState, {
            idle: copy.copyJson,
            copied: copy.copied,
            failed: copy.copyFailed,
          })}
        </button>
        <pre data-agent-role="result-json">
          <code>{text}</code>
        </pre>
      </div>
    </details>
  );
}

function ChainRow({ status }: { status: ChainStatus }) {
  const name = CHAIN_LABELS[status.chain];
  const { checker: copy } = useCopy();
  if (!status.ok) {
    return (
      <div className="chain-row">
        <span className="chain-name">{name}</span>
        <span className="chain-badge error">{copy.failed}</span>
        <span className="chain-detail">{copy.chainFailed}</span>
      </div>
    );
  }
  const badge =
    status.kind === "contract" ? (
      <span className="chain-badge contract">{copy.contractBadge}</span>
    ) : status.kind === "exposed-eoa" ? (
      <span className="chain-badge exposed">{copy.exposedBadge}</span>
    ) : (
      <span className="chain-badge fresh">{copy.freshBadge || FRESH_CHAIN_BADGE}</span>
    );
  const detail =
    status.kind === "contract"
      ? copy.chainContractDetail
      : status.nonce > 0
        ? (status.nonce === 1
            ? copy.sentOne
            : copy.sentMany.replace("{n}", status.nonce.toLocaleString()))
        : status.isDelegatedEoa
          ? copy.chainDelegated
          : copy.chainNever;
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
