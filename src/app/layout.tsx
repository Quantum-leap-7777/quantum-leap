import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PondBackground } from "@/components/PondBackground";
import { localeBootScript } from "@/i18n/locales";
import { introBootScript } from "@/lib/welcomeIntro";
import { fromInviteBootScript } from "@/lib/fromInviteBoot";
import { staleAssetBootScript } from "@/lib/staleAssetError";
import { SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Quantum leap",
      url: SITE_URL,
      description:
        "A free, open-source, nonprofit, read-only guide for Ethereum and Base. It checks whether a public address has shown its key. It never asks for a seed phrase or private key, never holds funds, and does not collect email. Eight languages. The questions page links to the community forum.",
      inLanguage: ["en", "es", "zh-Hans", "hi", "ar", "pt-BR", "fr", "ja"],
    },
    {
      "@type": "WebApplication",
      name: "Quantum leap",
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
        "Free, open-source, nonprofit educational guide for Ethereum and Base. Read-only: it never connects a wallet, never asks for a seed phrase or private key, never holds funds, and does not collect email.",
      inLanguage: ["en", "es", "zh-Hans", "hi", "ar", "pt-BR", "fr", "ja"],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Quantum leap — get ready for post-quantum Ethereum and Base",
    template: "%s · Quantum leap",
  },
  description:
    "A free, open-source, nonprofit tool that helps ordinary people and small organizations prepare for the move to quantum-safe cryptography on Base and Ethereum. No wallet connection, no signing, read-only.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#d5e6f3",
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
        <script dangerouslySetInnerHTML={{ __html: introBootScript() }} />
        <script dangerouslySetInnerHTML={{ __html: fromInviteBootScript() }} />
        <script dangerouslySetInnerHTML={{ __html: staleAssetBootScript() }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <PondBackground />
        {children}
      </body>
    </html>
  );
}
