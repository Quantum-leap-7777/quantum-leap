import type { Metadata } from "next";
import { QuestionsPage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.qa.metaTitle,
  description: en.qa.metaDescription,
};

export default function Page() {
  return <QuestionsPage locale="en" />;
}
