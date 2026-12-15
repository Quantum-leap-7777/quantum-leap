import type { Metadata } from "next";
import { AboutPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.about.metaTitle,
  description: en.about.metaDescription,
};

export default function Page() {
  return <AboutPage locale="en" />;
}
