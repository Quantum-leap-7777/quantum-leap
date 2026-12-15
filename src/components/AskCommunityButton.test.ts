import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AskCommunityButton } from "./AskCommunityButton";

describe("Ask the community", () => {
  it("has no href while the community is coming soon", () => {
    const html = renderToStaticMarkup(
      createElement(AskCommunityButton, { label: "Ask the community" }),
    );
    expect(html).not.toContain("href");
    expect(html).toContain("disabled");
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain("Ask the community");
    expect(html).not.toContain("<a");
  });
});
