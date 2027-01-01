// All effects use local media. The page remains usable without this module.
export const find=selector=>document.querySelector(selector);
export const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export const fine=matchMedia('(hover:hover) and (pointer:fine)');
export const clamp=v=>Math.min(1,Math.max(0,v));
const ease='cubic-bezier(.19,.82,.23,1)';
const running=new Set();
export function play(el,frames,ms,delay=0,easing=ease){
 if(!el||reduced.matches)return;
 const a=el.animate(frames,{duration:ms,delay,easing,fill:'backwards'});
 running.add(a);
 a.onfinish=a.oncancel=()=>running.delete(a);
 return a
}
export function stop(el){
 for(const a of running)if(a.effect?.target===el)a.cancel()
}
export const visibility=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('onscreen',e.isIntersecting)
});

export function observeVisibility(selector){document.querySelectorAll(selector).forEach(el=>visibility.observe(el))}
export const appear=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  appear.unobserve(e.target);
  play(e.target,[{opacity:.15,translate:'0 24px',rotate:'1deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],520,Number(e.target.dataset.delay||0))
 }
},{threshold:.12});
export function reveal(selector){document.querySelectorAll(selector).forEach(el=>appear.observe(el))}
export function onApproach(element,callback){
 if(!element)return;
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();callback()}
 },{threshold:.12});
 observer.observe(element)
}
reduced.addEventListener('change',()=>{if(reduced.matches)for(const a of running)a.cancel()});
