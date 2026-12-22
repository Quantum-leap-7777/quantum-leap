import { createElement } from "react";
import { KeepLabels } from "../i18n/keepLabels";
import { getMessages } from "../i18n/messages";
import type { Locale } from "../i18n/locales";
import {
  BASE_PQ_ANNOUNCEMENT,
  FOUNDING_MEMBERS,
} from "../lib/workingGroup";

export function WorkingGroupPage({ locale }: { locale: Locale }) {
  const copy = getMessages(locale).working;
  return createElement(
    "article",
    { className: "page" },
    createElement(
      "div",
      { className: "airy-panel" },
      createElement("h1", { className: "working-title" }, copy.title),
      createElement(
        "p",
        { className: "lead working-lead" },
        locale === "zh" ? createElement(KeepLabels, { text: copy.lead, locale }) : copy.lead,
      ),
      createElement(
        "p",
        null,
        createElement(
          "a",
          {
            href: BASE_PQ_ANNOUNCEMENT,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          copy.announcement,
        ),
      ),
    ),
    createElement(
      "div",
      { className: "callout warn" },
      createElement("p", null, locale === "zh" ? createElement(KeepLabels, { text: copy.safety, locale }) : copy.safety),
    ),
    createElement(
      "div",
      { className: "airy-panel" },
      createElement("h2", null, copy.listLabel),
      createElement(
        "ul",
        { className: "member-list" },
        FOUNDING_MEMBERS.map((member) =>
          createElement(
            "li",
            { key: member.name },
            member.href
              ? createElement(
                  "a",
                  {
                    href: member.href,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  },
                  createElement("bdi", null, member.name),
                )
              : createElement(
                  "span",
                  { className: "member-plain" },
                  createElement("bdi", null, member.name),
                ),
          ),
        ),
      ),
    ),
  );
}
