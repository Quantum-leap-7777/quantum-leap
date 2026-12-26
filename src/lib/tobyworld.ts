/** Official Tobyworld reference addresses and links. The page only lists them. */

export const TOBY_CONTRACT = "0xb8D98a102b0079B69FFbc760C8d857A31653e56e";

export const TOBY_LP_PROOF =
  "https://basescan.org/tx/0xbf757edbef9d49d710930cfb07d99d77067bee0f6d06f69d1dc7c47899b438f3";

export const TOBYWORLD_LINKS = [
  { id: "tobyworld", href: "https://tobyworld.app" },
  { id: "pond", href: "https://tobyworld.app/world/" },
  { id: "faucet", href: "https://tobyworld.app/faucet" },
  {
    id: "deeds",
    href: "https://opensea.io/collection/tobyworld-canonical-lore-land-deeds/overview",
  },
  { id: "tobyisms", href: "https://www.tobyisms.com/" },
  { id: "toadvault", href: "https://toadvault.xyz" },
  { id: "merch", href: "https://slice.so/store/2223" },
  { id: "x", href: "https://x.com/Tobyonbase" },
  { id: "telegram", href: "https://t.me/toadgang" },
] as const;

export type TobyworldLinkId = (typeof TOBYWORLD_LINKS)[number]["id"];
