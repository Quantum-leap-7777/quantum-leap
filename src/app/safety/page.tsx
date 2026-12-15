import type { Metadata } from "next";
import { SafetyPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.safety.metaTitle,
  description: en.safety.metaDescription,
};

export default function Page() {
  return <SafetyPage locale="en" />;
}
