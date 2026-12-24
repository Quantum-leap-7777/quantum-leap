import { createElement } from "react";
import { KeepLabels } from "../i18n/keepLabels";
import { getMessages } from "../i18n/messages";
import type { Locale } from "../i18n/locales";
import {
  BASE_PQ_ANNOUNCEMENT,
  FOUNDING_MEMBERS,
} from "../lib/workingGroup";

/** Longest first, so the working-group name stays with the post-quantum words. */
const HI_WORKING_KEEP = [
  "पोस्ट-क्वांटम कार्य समूह",
  "सीड फ्रेज़\u00a0(seed phrase)",
  "प्राइवेट की\u00a0(private key)",
  "पोस्ट-क्वांटम खाते",
  "पोस्ट-क्वांटम",
  "कार्य समूह",
  "(seed phrase)",
  "(private key)",
];

/** Keep the Hindi working-group phrases on one line. The words stay the same. */
function HiWorkingKeep({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${HI_WORKING_KEEP.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  );
  return text.split(pattern).map((part, index) =>
    HI_WORKING_KEEP.includes(part)
      ? createElement("span", { key: index, className: "keep-label" }, part)
      : part,
  );
}

/** Longest first, so the working-group name stays with the post-quantum words. */
const PT_WORKING_KEEP = [
  "grupo de trabalho pós-quântico",
  "frase de recuperação\u00a0(seed phrase)",
  "chave privada\u00a0(private key)",
  "contas pós-quânticas",
  "pós-quântico",
  "pós-quânticas",
  "(seed phrase)",
  "(private key)",
];

/** Keep the Portuguese working-group phrases on one line. The words stay the same. */
function PtWorkingKeep({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${PT_WORKING_KEEP.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  );
  return text.split(pattern).map((part, index) =>
    PT_WORKING_KEEP.includes(part)
      ? createElement("span", { key: index, className: "keep-label" }, part)
      : part,
  );
}

/** Longest first, so the working-group name stays with the post-quantum words. */
const FR_WORKING_KEEP = [
  "groupe de travail post-quantique",
  "phrase secrète de récupération\u00a0(seed phrase)",
  "clé privée\u00a0(private key)",
  "comptes post-quantiques",
  "post-quantique",
  "post-quantiques",
  "(seed phrase)",
  "(private key)",
];

/** Keep the French working-group phrases on one line. The words stay the same. */
function FrWorkingKeep({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${FR_WORKING_KEEP.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  );
  return text.split(pattern).map((part, index) =>
    FR_WORKING_KEEP.includes(part)
      ? createElement("span", { key: index, className: "keep-label" }, part)
      : part,
  );
}

function workingCopy(text: string, locale: Locale) {
  if (locale === "hi") return createElement(HiWorkingKeep, { text });
  if (locale === "pt") return createElement(PtWorkingKeep, { text });
  if (locale === "fr") return createElement(FrWorkingKeep, { text });
  if (locale === "zh") return createElement(KeepLabels, { text, locale });
  return text;
}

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
        workingCopy(copy.lead, locale),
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
      createElement("p", null, workingCopy(copy.safety, locale)),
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
