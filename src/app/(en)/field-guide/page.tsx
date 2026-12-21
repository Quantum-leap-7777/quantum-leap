import type { Metadata } from "next";
import { FieldGuidePage } from "@/views/FieldGuidePage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.fieldGuide.metaTitle,
  description: en.fieldGuide.metaDescription,
};

export default function Page() {
  return <FieldGuidePage locale="en" />;
}
