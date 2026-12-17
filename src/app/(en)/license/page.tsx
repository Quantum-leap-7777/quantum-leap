import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { LicensePage } from "@/views/pages";
import { en } from "@/i18n/messages/en";

const licenseText = readFileSync(path.join(process.cwd(), "LICENSE"), "utf8").replace(
  /\s+$/,
  "",
);

export const metadata: Metadata = {
  title: en.license.metaTitle,
  description: en.license.metaDescription,
};

export default function Page() {
  return <LicensePage locale="en" text={licenseText} />;
}
