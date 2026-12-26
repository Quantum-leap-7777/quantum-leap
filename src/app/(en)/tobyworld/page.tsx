import type { Metadata } from "next";
import { en } from "@/i18n/messages/en";
import { TobyworldPage } from "@/views/TobyworldPage";

export const metadata: Metadata = {
  title: en.tobyworld.metaTitle,
  description: en.tobyworld.metaDescription,
};

export default function Page() {
  return <TobyworldPage locale="en" />;
}
