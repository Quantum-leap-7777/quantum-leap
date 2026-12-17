import type { Metadata } from "next";
import { ScamPage } from "@/views/ScamPage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.scam.metaTitle,
  description: en.scam.metaDescription,
};

export default function Page() {
  return <ScamPage locale="en" />;
}
