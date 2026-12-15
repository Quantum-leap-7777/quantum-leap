import { SiteChrome } from "@/components/SiteChrome";
import { en } from "@/i18n/messages/en";

export default function EnglishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteChrome locale="en" messages={en}>
      {children}
    </SiteChrome>
  );
}
