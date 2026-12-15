import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { attemptCopy, copyButtonLabel } from "./copyText";

describe("copy result JSON", () => {
  it("shows Copy failed when the clipboard rejects", async () => {
    const state = await attemptCopy("{}", {
      writeText: async () => {
        throw new Error("denied");
      },
    });
    expect(state).toBe("failed");
    const html = renderToStaticMarkup(
      createElement(
        "button",
        { type: "button" },
        copyButtonLabel(state, {
          idle: "Copy JSON",
          copied: "Copied",
          failed: "Copy failed",
        }),
      ),
    );
    expect(html).toContain("Copy failed");
    expect(html).not.toContain("Copy JSON");
  });

  it("shows Copied when the clipboard accepts the text", async () => {
    let written = "";
    const state = await attemptCopy("hello", {
      writeText: async (value) => {
        written = value;
      },
    });
    expect(written).toBe("hello");
    expect(copyButtonLabel(state, { idle: "Copy JSON", copied: "Copied", failed: "Copy failed" })).toBe(
      "Copied",
    );
  });

  it("fails when there is no clipboard", async () => {
    expect(await attemptCopy("{}", null)).toBe("failed");
  });
});
