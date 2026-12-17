/**
 * Founding members of the Base Post-Quantum Working Group, in the order
 * Base published them (alphabetical). Each href is that project's own site.
 * A null href means the official site could not be verified: render the name
 * as plain text and do not guess a domain.
 */
export const BASE_PQ_ANNOUNCEMENT =
  "https://x.com/base/status/2133623775396860330";

export type FoundingMember = {
  name: string;
  href: `https://${string}` | null;
};

export const FOUNDING_MEMBERS: readonly FoundingMember[] = [
  { name: "1inch", href: "https://1inch.com" },
  { name: "Aave", href: "https://aave.com" },
  { name: "Aero", href: "https://aerodrome.finance" },
  { name: "Alchemy", href: "https://www.alchemy.com" },
  { name: "Axiom", href: "https://axiom.trade" },
  { name: "Bankr", href: "https://bankr.bot" },
  { name: "Clearstar", href: "https://www.clearstar.xyz" },
  { name: "Coinbase", href: "https://www.coinbase.com" },
  { name: "Conduit", href: "https://www.conduit.xyz" },
  { name: "Euler", href: "https://euler.finance" },
  { name: "Fireblocks", href: "https://www.fireblocks.com" },
  { name: "Gauntlet", href: "https://www.gauntlet.xyz" },
  { name: "Kyber Network", href: "https://kyber.network" },
  { name: "Ledger", href: "https://www.ledger.com" },
  { name: "LI.FI", href: "https://li.fi" },
  { name: "Moonwell", href: "https://moonwell.fi" },
  { name: "Morpho", href: "https://morpho.org" },
  { name: "Multipli", href: "https://multipli.fi" },
  { name: "Phantom", href: "https://phantom.com" },
  { name: "Privy", href: "https://www.privy.io" },
  { name: "Pyth", href: "https://www.pyth.network" },
  { name: "Quicknode", href: "https://www.quicknode.com" },
  { name: "Rainbow", href: "https://rainbow.me" },
  { name: "RedStone", href: "https://www.redstone.finance" },
  { name: "Relay", href: "https://relay.link" },
  { name: "Sky", href: "https://sky.money" },
  { name: "Spark", href: "https://spark.finance" },
  { name: "Steakhouse Financial", href: "https://www.steakhouse.financial" },
  { name: "Tenderly", href: "https://tenderly.co" },
  { name: "Turnkey", href: "https://www.turnkey.com" },
  { name: "Uniswap", href: "https://uniswap.org" },
  { name: "Veranta", href: "https://www.veranta.xyz" },
  { name: "Wirex", href: "https://www.wirexapp.com" },
];
