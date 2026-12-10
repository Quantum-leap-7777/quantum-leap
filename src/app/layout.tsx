import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SafetyBanner } from "@/components/SafetyBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: {
    default: "Quantum-Safe Switch — get ready for post-quantum Ethereum and Base",
    template: "%s · Quantum-Safe Switch",
  },
  description:
    "A free, open-source, nonprofit tool that helps ordinary people and small organizations prepare for the move to quantum-safe cryptography on Base and Ethereum. No wallet connection, no signing, read-only.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f2f29",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <SafetyBanner />
        <SiteHeader />
        <main id="main" className="site-main">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
