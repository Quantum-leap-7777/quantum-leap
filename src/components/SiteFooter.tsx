const REPO_URL = "https://origin.cursor.com/git/chad-karl/quantum-leap";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <h3>Quantum-Safe Switch</h3>
          <p>
            A free, open-source, nonprofit project helping people prepare
            calmly for post-quantum cryptography on Base and Ethereum.
          </p>
        </div>
        <div>
          <h3>This site</h3>
          <ul>
            <li>
              <a href="/">Quick check</a>
            </li>
            <li>
              <a href="/paths/">Choose your path</a>
            </li>
            <li>
              <a href="/safety/">Safety guide</a>
            </li>
            <li>
              <a href="/faq/">FAQ</a>
            </li>
            <li>
              <a href="/about/">About</a>
            </li>
            <li>
              <a href={REPO_URL} rel="noopener noreferrer">
                Source code
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3>Official sources</h3>
          <ul>
            <li>
              <a
                href="https://base.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Base
              </a>
            </li>
            <li>
              <a
                href="https://ethereum.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ethereum Foundation
              </a>
            </li>
            <li>
              <a
                href="https://safe.global"
                target="_blank"
                rel="noopener noreferrer"
              >
                Safe
              </a>
            </li>
            <li>
              <a
                href="https://csrc.nist.gov/pubs/fips/203/final"
                target="_blank"
                rel="noopener noreferrer"
              >
                NIST post-quantum standards
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-legal">
        <p>
          MIT licensed. Educational information only — not financial, legal, or
          security advice. We never ask for your seed phrase or private key,
          and we never hold your funds.
        </p>
      </div>
    </footer>
  );
}
