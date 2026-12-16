/** First-visit welcome. The choice stays in localStorage. No cookie, no network. */

export const INTRO_STORAGE_KEY = "qss-intro";
export const INTRO_SEEN = "seen";
export const INTRO_EVENT = "qss-intro";
export const INTRO_SLIDES = 5;

export type IntroDir = "ltr" | "rtl";
export type IntroMove = "next" | "prev" | "none";

const FIELDS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export function introIsSeen(value: string | null | undefined): boolean {
  return value === INTRO_SEEN;
}

/** Missing or unexpected values show the welcome. Only an explicit "seen" skips it. */
export function introShouldOpen(value: string | null | undefined): boolean {
  return !introIsSeen(value);
}

export function introKeyAction(
  key: string,
  dir: IntroDir,
  targetTag: string | null,
): IntroMove {
  if (targetTag && FIELDS.has(targetTag)) return "none";
  const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  if (key === forward) return "next";
  if (key === back) return "prev";
  return "none";
}

export function introMove(index: number, count: number, action: Exclude<IntroMove, "none">): number {
  if (count < 1) return 0;
  if (action === "next") return Math.min(count - 1, index + 1);
  return Math.max(0, index - 1);
}

/** A sideways swipe moves a slide. A small or mostly vertical move does not. */
export function introSwipe(dx: number, dy: number, dir: IntroDir): IntroMove {
  if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return "none";
  const towardEnd = dir === "rtl" ? dx > 0 : dx < 0;
  return towardEnd ? "next" : "prev";
}

export function introProgress(template: string, current: number, total: number): string {
  return template.replaceAll("{current}", String(current)).replaceAll("{total}", String(total));
}

/**
 * Runs in <head> before first paint.
 * A return visit hides the welcome. A first visit shows one slide and hides the app.
 * Skip, Let’s begin, and Watch the intro work even before the page hydrates.
 */
export function introBootScript(): string {
  return `(function(){
var KEY=${JSON.stringify(INTRO_STORAGE_KEY)};
var SEEN=${JSON.stringify(INTRO_SEEN)};
var EVENT=${JSON.stringify(INTRO_EVENT)};
var saved=null;
try{saved=localStorage.getItem(KEY);}catch(e){}
var root=document.documentElement;
if(saved===SEEN) root.classList.add("intro-seen");
else root.classList.add("intro-open");
function ping(){document.dispatchEvent(new Event(EVENT));}
document.addEventListener("click",function(event){
  var node=event.target;
  if(!node||!node.closest) return;
  if(node.closest("[data-intro-dismiss]")){
    root.classList.remove("intro-open");
    root.classList.add("intro-seen");
    try{localStorage.setItem(KEY,SEEN);}catch(e){}
    ping();
  }else if(node.closest("[data-intro-replay]")){
    root.classList.remove("intro-seen");
    root.classList.add("intro-open");
    ping();
  }
},true);
})();`;
}
