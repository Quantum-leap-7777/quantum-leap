import type { Metadata } from "next";
import { FaqPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.faq.metaTitle,
  description: en.faq.metaDescription,
};

export default function Page() {
  return <FaqPage locale="en" />;
}
