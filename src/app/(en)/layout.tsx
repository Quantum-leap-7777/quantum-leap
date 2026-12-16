import { SiteChrome } from "@/components/SiteChrome";
import { FontLinks } from "@/i18n/FontLinks";
import { en } from "@/i18n/messages/en";

export default function EnglishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <FontLinks locale="en" />
      <SiteChrome locale="en" messages={en}>
        {children}
      </SiteChrome>
    </>
  );
}
