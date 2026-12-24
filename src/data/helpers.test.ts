import { describe, expect, it } from "vitest";
import { forumProfileUrl } from "../lib/forum";
import { PUBLIC_HELPERS } from "./helpers";

describe("public helper list", () => {
  it("starts with the site admin and a Discourse profile", () => {
    expect(PUBLIC_HELPERS[0]).toEqual({
      username: "qss_admin",
      name: "Quantum-Safe Switch admin",
    });
    expect(forumProfileUrl("qss_admin")).toBe(
      "https://quantum-safe-switch.discourse.group/u/qss_admin",
    );
  });
});
