import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SafetyBanner } from "@/components/SafetyBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink, TranslationNotice } from "@/components/TranslationNotice";
import { localeBootScript } from "@/i18n/locales";
import { SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Quantum-Safe Switch",
      url: SITE_URL,
      description:
        "A free, open-source, nonprofit, read-only tool that helps people prepare for post-quantum cryptography on Base and Ethereum.",
    },
    {
      "@type": "WebApplication",
      name: "Quantum-Safe Switch",
      url: SITE_URL,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Free, open-source, nonprofit educational tool for post-quantum readiness on Base and Ethereum. Read-only: it never connects a wallet, never asks for a seed phrase or private key, and never holds funds.",
    },
  ],
};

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
  themeColor: "#F5F2EB",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeBootScript() }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SkipLink />
        <TranslationNotice />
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
