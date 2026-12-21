/** Temporary background preview. Choice stays in the query or on this device. */

export const BG_SCENES = ["mist", "water", "cosmos", "nature"] as const;
export type BgScene = (typeof BG_SCENES)[number];
export const BG_STORAGE_KEY = "qss-bg";
export const BG_DEFAULT: BgScene = "mist";

export function isBgScene(value: string | null | undefined): value is BgScene {
  return !!value && (BG_SCENES as readonly string[]).includes(value);
}

/** Query wins so a screenshot URL is stable. Otherwise use the saved tap, then mist. */
export function resolveBgScene(query: string | null | undefined, saved: string | null | undefined): BgScene {
  if (isBgScene(query)) return query;
  if (isBgScene(saved)) return saved;
  return BG_DEFAULT;
}

/**
 * Runs in <head> before first paint.
 * Reads ?bg= or localStorage, sets html[data-bg], and wires the preview pills.
 */
export function bgPreviewBootScript(): string {
  return `(function(){
var SCENES=${JSON.stringify(BG_SCENES)};
var KEY=${JSON.stringify(BG_STORAGE_KEY)};
var root=document.documentElement;
function ok(v){return SCENES.indexOf(v)!==-1;}
function read(){
  var q=null;
  try{q=new URLSearchParams(location.search).get("bg");}catch(e){}
  if(ok(q)) return q;
  var saved=null;
  try{saved=localStorage.getItem(KEY);}catch(e){}
  if(ok(saved)) return saved;
  return "mist";
}
function paint(name){
  root.setAttribute("data-bg", name);
  var buttons=document.querySelectorAll("[data-bg-pick]");
  for(var i=0;i<buttons.length;i++){
    var on=buttons[i].getAttribute("data-bg-pick")===name;
    buttons[i].setAttribute("aria-pressed", on?"true":"false");
  }
}
paint(read());
function ready(){paint(root.getAttribute("data-bg")||read());}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", ready);
else ready();
document.addEventListener("click", function(event){
  var node=event.target;
  if(!node||!node.closest) return;
  var btn=node.closest("[data-bg-pick]");
  if(!btn) return;
  var name=btn.getAttribute("data-bg-pick");
  if(!ok(name)) return;
  try{localStorage.setItem(KEY,name);}catch(e){}
  paint(name);
  try{
    var url=new URL(location.href);
    url.searchParams.set("bg", name);
    history.replaceState(null,"",url.pathname+url.search+url.hash);
  }catch(e){}
});
})();`;
}
