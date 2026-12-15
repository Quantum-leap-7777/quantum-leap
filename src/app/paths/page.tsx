import type { Metadata } from "next";
import { PathsPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.paths.index.metaTitle,
  description: en.paths.index.metaDescription,
};

export default function Page() {
  return <PathsPage locale="en" />;
}
