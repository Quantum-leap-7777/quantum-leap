import { BASE_RPC_URL, ETH_RPC_URL, hostFromRpcUrl } from "../lib/rpcHosts";
import type { Messages } from "./messages/en";

/**
 * Strings the shell needs on every page: banner, menu, intro, reader, footer.
 * Page articles stay on the server and are not copied into this object.
 */
export type ChromeMessages = Pick<
  Messages,
  | "skip"
  | "banner"
  | "bannerRegion"
  | "read"
  | "review"
  | "reviewRegion"
  | "brand"
  | "nav"
  | "picker"
  | "intro"
  | "footer"
>;

export function chromeMessages(messages: Messages): ChromeMessages {
  return {
    skip: messages.skip,
    banner: messages.banner,
    bannerRegion: messages.bannerRegion,
    read: messages.read,
    review: messages.review,
    reviewRegion: messages.reviewRegion,
    brand: messages.brand,
    nav: messages.nav,
    picker: messages.picker,
    intro: messages.intro,
    footer: messages.footer,
  };
}

export type CheckerCopy = {
  checker: Messages["checker"];
  samples: Messages["samples"];
  /** Host the Ethereum lookup actually calls. Same value as ETH_RPC_URL. */
  ethHost: string;
  /** Host the Base lookup actually calls. Same value as BASE_RPC_URL. */
  baseHost: string;
};

export function checkerCopy(messages: Messages): CheckerCopy {
  return {
    checker: messages.checker,
    samples: messages.samples,
    ethHost: hostFromRpcUrl(ETH_RPC_URL),
    baseHost: hostFromRpcUrl(BASE_RPC_URL),
  };
}

export type PathCardCopy = {
  cards: Messages["paths"]["cards"];
  statusLive: string;
  statusGuide: string;
};

export function pathCardCopy(messages: Messages): PathCardCopy {
  return {
    cards: messages.paths.cards,
    statusLive: messages.paths.statusLive,
    statusGuide: messages.paths.statusGuide,
  };
}

export type NotifyCopy = {
  notify: Messages["notify"];
  statusSoon: string;
};

export function notifyCopy(messages: Messages): NotifyCopy {
  return { notify: messages.notify, statusSoon: messages.paths.statusSoon };
}

/** What the home page hands to client components, plus the shared shell. */
export function homeClientPayload(messages: Messages) {
  return {
    chrome: chromeMessages(messages),
    mini: messages.mini,
    ...checkerCopy(messages),
    ...pathCardCopy(messages),
  };
}

export function walkClientPayload(messages: Messages) {
  return {
    walk: messages.walk,
    ...checkerCopy(messages),
    ...notifyCopy(messages),
    statusLive: messages.paths.statusLive,
  };
}
