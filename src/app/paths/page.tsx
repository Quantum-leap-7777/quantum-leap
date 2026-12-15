import type { Metadata } from "next";
import { PathCards } from "@/components/PathCards";

export const metadata: Metadata = {
  title: "Choose your path",
  description:
    "Five ways to get ready for post-quantum Ethereum and Base: do it yourself, be walked through it, stay safe meanwhile, bring someone you trust, or scan your organization.",
};

export default function PathsPage() {
  return (
    <div className="page-wide">
      <h1>Choose your path</h1>
      <p className="lead">
        There&rsquo;s no single right way to prepare for the quantum-safe
        switch. Pick the path that fits how you&rsquo;d like to handle it.
        &ldquo;Walk me through it&rdquo; and &ldquo;keep me safe
        meanwhile&rdquo; are live today. The others are previews with their
        planned timeline.
      </p>
      <PathCards />
    </div>
  );
}
