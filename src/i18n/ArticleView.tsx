import { RichText } from "./RichText";
import type { Locale } from "./locales";

export type TextBlock =
  | { kind: "p"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "callout"; tone: "good" | "danger"; text: string }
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
  bannerTone?: "live" | "soon";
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
      <h1>{article.title}</h1>
      <p className="lead">
        <RichText text={article.lead} locale={locale} />
      </p>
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
  signup,
}: {
  block: TextBlock;
  locale: Locale;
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
  return signup ? <>{signup}</> : null;
}
