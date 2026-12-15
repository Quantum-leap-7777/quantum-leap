import { createElement } from "react";

/**
 * Placeholder until a community forum exists. It is a button, not a link:
 * no href, not clickable, and marked aria-disabled.
 */
export function AskCommunityButton({ label }: { label: string }) {
  return createElement(
    "button",
    {
      type: "button",
      className: "button ask-placeholder",
      disabled: true,
      "aria-disabled": "true",
    },
    label,
  );
}
