import type { Metadata } from "next";
import { HelpPage } from "@/views/HelpPage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.help.metaTitle,
  description: en.help.metaDescription,
};

export default function Page() {
  return <HelpPage locale="en" />;
}
