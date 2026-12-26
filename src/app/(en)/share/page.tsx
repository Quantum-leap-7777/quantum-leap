import type { Metadata } from "next";
import { en } from "@/i18n/messages/en";
import { SharePage } from "@/views/SharePage";

export const metadata: Metadata = {
  title: en.share.metaTitle,
  description: en.share.metaDescription,
};

export default function Page() {
  return <SharePage locale="en" />;
}
