import type { Metadata } from "next";
import { OrgPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.soon.org.metaTitle,
  description: en.soon.org.metaDescription,
};

export default function Page() {
  return <OrgPage locale="en" />;
}
