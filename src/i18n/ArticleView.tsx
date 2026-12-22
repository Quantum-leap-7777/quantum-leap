import { CopyPageLink, PrintListButton } from "@/components/PathActions";
import { getMessages } from "./messages";
import { RichText } from "./RichText";
import type { Locale } from "./locales";

export type TextBlock =
  | { kind: "p"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "callout"; tone: "good" | "danger"; text: string }
  | { kind: "curious"; text: string }
  | { kind: "copy" }
  | { kind: "print" }
  | { kind: "signup" };

export type ArticleSection = {
  id?: string;
  title: string;
  blocks: TextBlock[];
};

export type ArticleContent = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  banner?: string;
  bannerTone?: "live" | "soon" | "guide";
  copyLabel?: string;
  copiedLabel?: string;
  copyFailed?: string;
  printLabel?: string;
  sections: ArticleSection[];
};

export function ArticleView({
  article,
  locale,
  signup,
}: {
  article: ArticleContent;
  locale: Locale;
  signup?: React.ReactNode;
}) {
  return (
    <article className="page">
      <div className="airy-panel">
        <h1>{article.title}</h1>
        <p className="lead">
          <RichText text={article.lead} locale={locale} />
        </p>
      </div>
      {article.banner ? (
        <div
          className={
            article.bannerTone === "live" ? "callout good" : "callout"
          }
          role="note"
        >
          <p>
            <RichText text={article.banner} locale={locale} />
          </p>
        </div>
      ) : null}
      {article.sections.map((section) => (
        <section
          className="content-section"
          id={section.id}
          key={section.id || section.title}
        >
          <h2>{section.title}</h2>
          {section.blocks.map((block, index) => (
            <BlockView
              block={block}
              key={`${section.title}-${index}`}
              locale={locale}
              article={article}
              signup={signup}
            />
          ))}
        </section>
      ))}
    </article>
  );
}

function BlockView({
  block,
  locale,
  article,
  signup,
}: {
  block: TextBlock;
  locale: Locale;
  article: ArticleContent;
  signup?: React.ReactNode;
}) {
  if (block.kind === "p") {
    return (
      <p>
        <RichText locale={locale} text={block.text} />
      </p>
    );
  }
  if (block.kind === "h3") return <h3>{block.text}</h3>;
  if (block.kind === "ul" || block.kind === "ol") {
    const List = block.kind;
    return (
      <List>
        {block.items.map((item) => (
          <li key={item}>
            <RichText locale={locale} text={item} />
          </li>
        ))}
      </List>
    );
  }
  if (block.kind === "callout") {
    return (
      <div className={`callout ${block.tone}`} role="note">
        <p>
          <RichText locale={locale} text={block.text} />
        </p>
      </div>
    );
  }
  if (block.kind === "curious") {
    return (
      <details className="explainer">
        <summary>{getMessages(locale).read.curiousLead}</summary>
        <div className="explainer-body">
          <p>
            <RichText locale={locale} text={block.text} />
          </p>
        </div>
      </details>
    );
  }
  if (block.kind === "copy") {
    return (
      <p className="no-print" data-read="skip">
        <CopyPageLink
          idle={article.copyLabel ?? ""}
          copied={article.copiedLabel ?? ""}
          failed={article.copyFailed ?? ""}
        />
      </p>
    );
  }
  if (block.kind === "print") {
    return (
      <p className="no-print" data-read="skip">
        <PrintListButton label={article.printLabel ?? ""} />
      </p>
    );
  }
  return signup ? <>{signup}</> : null;
}
