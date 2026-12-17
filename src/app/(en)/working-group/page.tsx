import type { Metadata } from "next";
import { en } from "@/i18n/messages/en";
import { WorkingGroupPage } from "@/views/WorkingGroupPage";

export const metadata: Metadata = {
  title: en.working.metaTitle,
  description: en.working.metaDescription,
};

export default function Page() {
  return <WorkingGroupPage locale="en" />;
}
