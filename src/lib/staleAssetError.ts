/**
 * After a new publish, a tab that still has the previous HTML can ask for
 * script files that are gone. Those failures look like chunk or module load
 * errors. Reload once, then show the calm card if the reload did not help.
 */

export const STALE_ASSET_RELOAD_KEY = "ql-stale-asset-reload";

const STALE_ASSET_MARKERS = [
  "ChunkLoadError",
  "Loading chunk",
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

/**
 * Runs before paint so a missing `/_next/static/` file after a publish can
 * reload once, even when the failure never reaches the React error card.
 */
export function staleAssetBootScript(): string {
  return `(function(){
var KEY=${JSON.stringify(STALE_ASSET_RELOAD_KEY)};
function stale(text){
  text=String(text||"");
  return text.indexOf("ChunkLoadError")!==-1||text.indexOf("Loading chunk")!==-1||text.indexOf("Failed to fetch dynamically imported module")!==-1||text.indexOf("Importing a module script failed")!==-1;
}
function maybeReload(text){
  if(!stale(text))return;
  try{
    if(sessionStorage.getItem(KEY)==="1")return;
    sessionStorage.setItem(KEY,"1");
  }catch(e){return;}
  location.reload();
}
window.addEventListener("error",function(e){
  var t=e&&e.target;
  if(t&&t.tagName==="SCRIPT"&&t.src&&String(t.src).indexOf("/_next/static/")!==-1){
    maybeReload("Loading chunk");
    return;
  }
  maybeReload((e&&e.message)||(e&&e.error&&((e.error.name||"")+" "+(e.error.message||"")))||"");
},true);
window.addEventListener("unhandledrejection",function(e){
  var r=e&&e.reason;
  maybeReload(r&&(((r.name||"")+" "+(r.message||r))||""));
});
})();`;
}
