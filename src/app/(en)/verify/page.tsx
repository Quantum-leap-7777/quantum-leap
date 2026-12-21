import type { Metadata } from "next";
import { VerifyPage } from "@/views/VerifyPage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.verify.metaTitle,
  description: en.verify.metaDescription,
};

export default function Page() {
  return <VerifyPage locale="en" />;
}
