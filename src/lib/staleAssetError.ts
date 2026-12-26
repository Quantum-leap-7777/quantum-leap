/**
 * After a new publish, a tab that still has the previous HTML can ask for
 * script or CSS files that are gone. Those failures look like chunk or module
 * load errors. Reload once, then show the calm card if the reload did not help.
 */

export const STALE_ASSET_RELOAD_KEY = "ql-stale-asset-reload";

const STALE_ASSET_MARKERS = [
  "ChunkLoadError",
  "Loading chunk",
  "Loading CSS chunk",
  "Failed to fetch dynamically imported module",
  "Importing a module script failed",
] as const;

export function isStaleAssetError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error && typeof error.name === "string" ? error.name : "";
  const message =
    "message" in error && typeof error.message === "string" ? error.message : "";
  const text = `${name} ${message}`;
  return STALE_ASSET_MARKERS.some((marker) => text.includes(marker));
}

type ReloadStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Returns true when a reload was started. Storage is wrapped so private mode
 * or a blocked sessionStorage cannot throw, and a second failure cannot loop.
 */
export function reloadOnceForStaleAsset(
  error: unknown,
  options?: {
    storage?: ReloadStorage | null;
    reload?: () => void;
  },
): boolean {
  if (!isStaleAssetError(error)) return false;

  try {
    const storage =
      options && "storage" in options ? options.storage : sessionStorage;
    if (!storage) return false;
    if (storage.getItem(STALE_ASSET_RELOAD_KEY) === "1") return false;
    storage.setItem(STALE_ASSET_RELOAD_KEY, "1");
  } catch {
    return false;
  }

  const reload = options?.reload ?? (() => window.location.reload());
  reload();
  return true;
}
