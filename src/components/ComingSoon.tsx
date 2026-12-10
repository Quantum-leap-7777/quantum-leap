import Link from "next/link";

interface ComingSoonProps {
  title: string;
  lead: string;
  /** What this path will do once it ships. */
  features: string[];
  children?: React.ReactNode;
}

export function ComingSoon({ title, lead, features, children }: ComingSoonProps) {
  return (
    <article className="page">
      <p className="soon-banner">Coming soon — not available yet</p>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>

      <section className="content-section">
        <h2>What this path will do</h2>
        <ul>
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        {children}
      </section>

      <section className="content-section">
        <h2>Timeline</h2>
        <ol className="timeline">
          <li>
            <span className="when">Targeted Q1 2027</span>
            Migration wizard opens on testnet, so you can practice with no real
            funds at stake.
          </li>
          <li>
            <span className="when">Targeted mid-2027</span>
            Mainnet release, after an independent security audit of the wizard
            and its contracts.
          </li>
        </ol>
        <div className="callout warn">
          <p>
            <strong>Dates are targets, not commitments.</strong> Post-quantum
            support on Base and in Safe depends on work by those teams, and
            their announced dates are targets too. We will update this page as
            things firm up — always confirm against{" "}
            <a href="https://base.org" target="_blank" rel="noopener noreferrer">
              base.org
            </a>{" "}
            and{" "}
            <a
              href="https://safe.global"
              target="_blank"
              rel="noopener noreferrer"
            >
              safe.global
            </a>
            .
          </p>
        </div>
      </section>

      <section className="content-section">
        <h2>What you can do today</h2>
        <p>
          Nothing about your wallet needs to change right now. If you want to
          prepare, run the <Link href="/">free quick check</Link> on your
          address and read{" "}
          <Link href="/paths/keep-me-safe/">
            the &ldquo;keep me safe meanwhile&rdquo; guidance
          </Link>
          , which is available today.
        </p>
      </section>
    </article>
  );
}
