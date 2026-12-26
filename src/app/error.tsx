"use client";

import { CalmError } from "@/components/CalmError";

export default function Error({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CalmError error={error} />;
}
