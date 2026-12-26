import type { Metadata } from "next";
import { WalkPage } from "@/views/WalkPage";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.walk.metaTitle,
  description: en.walk.metaDescription,
};

export default function Page() {
  return <WalkPage locale="en" />;
}
