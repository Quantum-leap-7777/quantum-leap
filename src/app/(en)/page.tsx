import type { Metadata } from "next";
import { HomePage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.meta.siteTitle,
  description: en.meta.siteDescription,
};

export default function Page() {
  return <HomePage locale="en" />;
}
