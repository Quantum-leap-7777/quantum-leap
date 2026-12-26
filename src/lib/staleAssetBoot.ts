import { STALE_ASSET_RELOAD_KEY } from "./staleAssetError";

/**
 * Runs before paint so a missing `/_next/static/` file after a publish can
 * reload once, even when the failure never reaches the React error card.
 */
export function staleAssetBootScript(): string {
  return `(function(){
var KEY=${JSON.stringify(STALE_ASSET_RELOAD_KEY)};
function stale(text){
  text=String(text||"");
  return text.indexOf("ChunkLoadError")!==-1||text.indexOf("Loading chunk")!==-1||text.indexOf("Loading CSS chunk")!==-1||text.indexOf("Failed to fetch dynamically imported module")!==-1||text.indexOf("Importing a module script failed")!==-1;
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
  if(t&&(t.tagName==="SCRIPT"||t.tagName==="LINK")&&(t.src||t.href)&&String(t.src||t.href).indexOf("/_next/static/")!==-1){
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
