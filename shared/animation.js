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
// Finite, damped entrance: a quick rise, small overshoot, recoil, and rest.
export function springIn(el,delay=0,amount=1){
 if(!el||reduced.matches)return;
 const big=el.matches('h1,h2,h3');
 const y=big?32:20, tilt=big?1.25:.55, stretch=big?.034:.016;
 play(el,[
  {opacity:.08,translate:'0 '+y*amount+'px',rotate:(-tilt*amount)+'deg',scale:(1-stretch*amount)+' '+(1-stretch*amount),offset:0},
  {opacity:1,translate:'0 -'+(big?6:3)*amount+'px',rotate:(tilt*.45*amount)+'deg',scale:(1+stretch*.65*amount)+' 1',offset:.48},
  {opacity:1,translate:'0 '+2*amount+'px',rotate:(-tilt*.20*amount)+'deg',scale:'1 '+(1+stretch*.25*amount),offset:.70},
  {opacity:1,translate:'0 -'+.6*amount+'px',rotate:'0deg',scale:'1 1',offset:.87},
  {opacity:1,translate:'0 0',rotate:'0deg',scale:'1 1',offset:1}
 ],big?710:590,delay,'cubic-bezier(.21,.65,.30,1)')
}
export const appear=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  appear.unobserve(e.target);
  springIn(e.target,Number(e.target.dataset.delay||0))
 }
},{threshold:.12});
export function reveal(selector){document.querySelectorAll(selector).forEach(el=>appear.observe(el))}
export function revealCascade(selector,spacing=70){
 document.querySelectorAll(selector).forEach((el,i)=>{el.dataset.delay=Math.min(240,i*spacing);appear.observe(el)})
}
export function onApproach(element,callback){
 if(!element)return;
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();callback()}
 },{threshold:.12});
 observer.observe(element)
}
reduced.addEventListener('change',()=>{if(reduced.matches)for(const a of running)a.cancel()});
