import { describe, expect, it } from "vitest";
import {
  outFileForRoute,
  plainMetadataIssues,
} from "../../scripts/check-plain-metadata.mjs";
import { LOCALES } from "../i18n/locales";
import routes from "./routes.json";

describe("plain-text document metadata", () => {
  it("maps every locale and route onto a static HTML file", () => {
    expect(LOCALES).toEqual(["en", "es", "zh", "hi", "ar", "pt", "fr", "ja"]);
    expect(outFileForRoute("en", "/")).toBe("index.html");
    expect(outFileForRoute("en", "/share/")).toBe("share/index.html");
    expect(outFileForRoute("ja", "/")).toBe("ja/index.html");
    expect(outFileForRoute("ja", "/share/")).toBe("ja/share/index.html");
    expect(outFileForRoute("ja", "/field-guide/")).toBe("ja/field-guide/index.html");
    expect(routes).toContain("/share/");
    expect(routes).toContain("/about/");
  });

  it("rejects raw tags in titles and social metadata", () => {
    const dirty = `<html><head>
      <title>この<wbr>案内を<wbr>共有する<wbr><span class="ja-keep"> · Quantum leap</span></title>
      <meta name="description" content="案内を<wbr>共有する"/>
      <meta property="og:title" content="共有する<span> · Quantum leap</span>"/>
    </head><body><h1>この<wbr>案内を<wbr>共有する</h1></body></html>`;
    const issues = plainMetadataIssues(dirty, "ja/share/index.html");
    expect(issues.some((issue) => issue.includes("<title>"))).toBe(true);
    expect(issues.some((issue) => issue.includes("description"))).toBe(true);
    expect(issues.some((issue) => issue.includes("og:title"))).toBe(true);
  });

  it("allows Japanese phrase markup in the visible body", () => {
    const clean = `<html lang="ja"><head>
      <title>この案内を共有する · Quantum leap</title>
      <meta name="description" content="自分で送れる落ち着いたリンクを作ります。"/>
    </head><body><h1>この<wbr>案内を<wbr>共有する</h1></body></html>`;
    expect(plainMetadataIssues(clean, "ja/share/index.html")).toEqual([]);
  });
});
