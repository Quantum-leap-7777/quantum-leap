import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { RichText } from "@/i18n/RichText";
import { en } from "@/i18n/messages/en";
import { chromeMessages } from "@/i18n/slices";

export default function NotFound() {
  const copy = en.notFound;
  return (
    <SiteChrome locale="en" messages={chromeMessages(en)}>
      <article className="page">
        <div className="airy-panel">
          <h1>{copy.title}</h1>
          <p>
            <RichText locale="en" text={copy.body} />
          </p>
          <p>
            <Link href="/">{copy.home}</Link>
          </p>
        </div>
      </article>
    </SiteChrome>
  );
}
