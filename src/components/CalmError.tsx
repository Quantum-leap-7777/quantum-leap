"use client";

import { useEffect } from "react";
import { reloadOnceForStaleAsset } from "@/lib/staleAssetError";

const COPY = {
  brand: "Quantum leap",
  title: "This page needs a refresh.",
  body: "The page did not finish loading. This can happen just after the guide is updated. Refresh to try again, or go back to the start.",
  refresh: "Refresh page",
  home: "Back to Home",
} as const;

export function CalmError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    reloadOnceForStaleAsset(error);
  }, [error]);

  return (
    <main id="main" className="site-main">
      <article className="page">
        <div className="airy-panel">
          <p className="eyebrow">{COPY.brand}</p>
          <h1>{COPY.title}</h1>
          <p>{COPY.body}</p>
          <p>
            <button
              type="button"
              className="button"
              onClick={() => window.location.reload()}
            >
              {COPY.refresh}
            </button>
          </p>
          <p>
            <a href="/">{COPY.home}</a>
          </p>
        </div>
      </article>
    </main>
  );
}
