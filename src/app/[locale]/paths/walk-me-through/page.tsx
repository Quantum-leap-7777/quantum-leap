import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WalkPage } from "@/views/WalkPage";
import { getMessages } from "@/i18n/messages";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  const copy = messages.walk;
  return { title: copy.metaTitle, description: copy.metaDescription };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <WalkPage locale={locale} />;
}
