/** ENS names resolve toward an address. The arrow follows the page direction. */
export function ensArrowForDir(dir: "ltr" | "rtl"): "→" | "←" {
  return dir === "rtl" ? "←" : "→";
}

export function ensResolutionText(
  ensName: string | undefined,
  address: string,
  dir: "ltr" | "rtl",
): string {
  return ensName ? `${ensName} ${ensArrowForDir(dir)} ${address}` : address;
}
