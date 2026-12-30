/** ENS names resolve toward an address. The arrow follows the page direction. */
export function ensArrowForDir(dir: "ltr" | "rtl"): "→" | "←" {
  return dir === "rtl" ? "←" : "→";
}

/**
 * Logical reading order: name, arrow, address.
 * The result line isolates the name and the address so this order still
 * matches the screen when the page is RTL and the name is Latin.
 */
export function ensResolutionText(
  ensName: string | undefined,
  address: string,
  dir: "ltr" | "rtl",
): string {
  return ensName ? `${ensName} ${ensArrowForDir(dir)} ${address}` : address;
}
