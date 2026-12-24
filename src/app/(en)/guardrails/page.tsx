import type { Metadata } from "next";
import { GuardrailsPage } from "@/views/GuardrailsPage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.guardrails.metaTitle,
  description: en.guardrails.metaDescription,
};

export default function Page() {
  return <GuardrailsPage locale="en" />;
}
