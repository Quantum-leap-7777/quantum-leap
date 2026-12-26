"use client";

import "./globals.css";
import { useEffect } from "react";
import { reloadOnceForStaleAsset } from "@/lib/staleAssetError";
import { staleAssetBootScript } from "@/lib/staleAssetBoot";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reloadOnceForStaleAsset(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: staleAssetBootScript() }} />
        <main id="main" className="site-main">
          <article className="page">
            <div className="airy-panel">
              <p className="eyebrow">Quantum leap</p>
              <h1>This page needs a refresh.</h1>
              <p>
                The page did not finish loading. This can happen just after the
                guide is updated. Refresh to try again, or go back to the start.
              </p>
              <p>
                <button
                  type="button"
                  className="button"
                  onClick={() => window.location.reload()}
                >
                  Refresh page
                </button>
              </p>
              <p>
                <a href="/">Back to Home</a>
              </p>
            </div>
          </article>
        </main>
      </body>
    </html>
  );
}
