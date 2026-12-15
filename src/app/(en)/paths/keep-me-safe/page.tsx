import type { Metadata } from "next";
import { KeepPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.keep.metaTitle,
  description: en.keep.metaDescription,
};

export default function Page() {
  return <KeepPage locale="en" />;
}
