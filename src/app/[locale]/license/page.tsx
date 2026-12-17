import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LicensePage } from "@/views/pages";
import { getMessages } from "@/i18n/messages";
import { isLocale } from "@/i18n/locales";

const licenseText = readFileSync(path.join(process.cwd(), "LICENSE"), "utf8").replace(
  /\s+$/,
  "",
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getMessages(locale).license;
  return { title: copy.metaTitle, description: copy.metaDescription };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LicensePage locale={locale} text={licenseText} />;
}
