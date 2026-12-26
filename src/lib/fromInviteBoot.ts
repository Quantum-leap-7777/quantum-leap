import { MESSAGES } from "../i18n/messages";
import { LOCALES } from "../i18n/locales";
import { FROM_NAME_MAX } from "./fromInvite";

/**
 * Tiny head script for the `#from=` welcome note.
 * It stays out of the Home React bundle. Names are written with textContent.
 */
export function fromInviteBootScript(): string {
  const copy: Record<string, { welcome: string; close: string }> = {};
  for (const locale of LOCALES) {
    copy[locale] = {
      welcome: MESSAGES[locale].share.welcome,
      close: MESSAGES[locale].share.welcomeClose,
    };
  }
  return `(function(){
var MAX=${FROM_NAME_MAX};
var COPY=${JSON.stringify(copy).replace(/</g, "\\u003c")};
var ALLOWED=/^[\\p{L}\\p{M}\\p{N}]+(?:[ '\\u2019-][\\p{L}\\p{M}\\p{N}]+)*$/u;
function localeFromPath(path){
  var first=(path.split("/").filter(Boolean)[0]||"");
  return COPY[first]?first:"en";
}
function sanitize(raw){
  if(typeof raw!=="string") return null;
  var value=raw;
  value=value.replace(/[\\u0000-\\u001F\\u007F-\\u009F]/g,"");
  if(/[<>]/.test(value)) return null;
  value=value.replace(/<[^>]*>/g,"");
  value=value.trim().replace(/\\s+/g," ");
  if(!value||value.length>MAX) return null;
  if(!ALLOWED.test(value)) return null;
  return value;
}
function parseHash(hash){
  if(!hash) return null;
  var trimmed=hash.charAt(0)==="#"?hash.slice(1):hash;
  if(trimmed.slice(0,5).toLowerCase()!=="from=") return null;
  var decoded=null;
  try{decoded=decodeURIComponent(trimmed.slice(5));}catch(e){return null;}
  return sanitize(decoded);
}
var dismissed=false;
function hide(){
  var old=document.getElementById("from-welcome");
  if(old&&old.parentNode) old.parentNode.removeChild(old);
}
function show(){
  hide();
  var name=parseHash(location.hash||"");
  if(!name||!document.body) return;
  var locale=localeFromPath(location.pathname||"/");
  var text=COPY[locale]||COPY.en;
  var note=document.createElement("div");
  note.id="from-welcome";
  note.className="from-welcome";
  note.setAttribute("role","status");
  var line=document.createElement("p");
  line.textContent=text.welcome.split("{name}").join(name);
  var close=document.createElement("button");
  close.type="button";
  close.className="from-welcome-close";
  close.textContent=text.close;
  close.addEventListener("click",function(){
    dismissed=true;
    hide();
  });
  note.appendChild(line);
  note.appendChild(close);
  var banner=document.querySelector(".safety-banner");
  if(banner&&banner.parentNode) banner.parentNode.insertBefore(note,banner.nextSibling);
  else document.body.insertBefore(note,document.body.firstChild);
}
function restore(){
  if(dismissed) return;
  if(!parseHash(location.hash||"")) return;
  if(!document.getElementById("from-welcome")) show();
}
function watch(){
  if(!document.body||window.__fromInviteWatch) return;
  window.__fromInviteWatch=1;
  new MutationObserver(restore).observe(document.body,{childList:true,subtree:true});
}
function boot(){
  show();
  watch();
  restore();
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot);
else boot();
window.addEventListener("hashchange",function(){
  dismissed=false;
  show();
});
window.addEventListener("load",restore);
})();`;
}
