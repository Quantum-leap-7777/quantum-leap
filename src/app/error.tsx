"use client";

import { useEffect } from "react";
import { reloadOnceForStaleAsset } from "@/lib/staleAssetError";

export default function Error({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reloadOnceForStaleAsset(error);
  }, [error]);

  return (
    <main id="main" className="site-main">
      <article className="page">
        <div className="airy-panel">
          <p className="eyebrow">Quantum leap</p>
          <h1>This page needs a refresh.</h1>
          <p>
            The page did not finish loading. This can happen just after the guide
            is updated. Refresh to try again, or go back to the start.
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
  );
}
