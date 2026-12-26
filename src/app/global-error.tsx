"use client";

import "./globals.css";
import { CalmError } from "@/components/CalmError";
import { PondBackground } from "@/components/PondBackground";
import { staleAssetBootScript } from "@/lib/staleAssetError";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: staleAssetBootScript() }} />
        <PondBackground />
        <CalmError error={error} />
      </body>
    </html>
  );
}
