import type { Metadata } from "next";
import { BringPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.soon.bring.metaTitle,
  description: en.soon.bring.metaDescription,
};

export default function Page() {
  return <BringPage locale="en" />;
}
