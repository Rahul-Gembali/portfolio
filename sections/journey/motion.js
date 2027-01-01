import {find,clamp,reduced,revealCascade} from '../../shared/animation.js';
export function motion(){
 revealCascade('.journeyGrid>div:first-child > *');
 revealCascade('#journey .timeline article',85);
 const timeline=find('.timeline');
 let frame=0;
 function scrub(){
  frame=0;
  if(reduced.matches)return;
  const t=timeline.getBoundingClientRect(),vh=innerHeight;
  if(t.bottom>0&&t.top<vh){
   const line=clamp((vh*.72-t.top)/t.height);
   timeline.style.setProperty('--read',line);
   for(const entry of timeline.children)entry.classList.toggle('reached',entry.getBoundingClientRect().top<=vh*.72);
  }
 }
 function update(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(scrub)}
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',update);
 reduced.addEventListener('change',update);
 update();
}
