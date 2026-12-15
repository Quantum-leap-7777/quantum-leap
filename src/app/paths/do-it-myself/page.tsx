import type { Metadata } from "next";
import { SoonPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.soon.doItMyself.metaTitle,
  description: en.soon.doItMyself.metaDescription,
};

export default function Page() {
  return <SoonPage locale="en" which="doItMyself" />;
}
