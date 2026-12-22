import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuardrailsPage } from "@/views/GuardrailsPage";
import { getMessages } from "@/i18n/messages";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getMessages(locale).guardrails;
  return { title: copy.metaTitle, description: copy.metaDescription };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <GuardrailsPage locale={locale} />;
}
