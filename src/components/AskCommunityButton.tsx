import { createElement } from "react";

/**
 * Opens this language's Discourse category in a new tab.
 * The forum is linked, never embedded.
 */
export function AskCommunityButton({ label, href }: { label: string; href: string }) {
  return createElement(
    "a",
    {
      className: "button",
      href,
      target: "_blank",
      rel: "noopener noreferrer",
    },
    label,
  );
}
