import {find,stop,play,reduced,observeVisibility,onApproach,reveal,springIn} from '../../shared/animation.js';
export function motion(){
 // Cut to the newly selected project without displaying the previous image.
 const cuts={
  ananta:['polygon(-30% 0,20% 0,-10% 100%,-60% 100%)','polygon(-30% 0,135% 0,105% 100%,-60% 100%)'],
  kestrel:['circle(1% at 50% 50%)','circle(76% at 50% 50%)'],
  campus:['inset(0 0 98% 0 round 9px)','inset(0 0 0% 0 round 9px)']
 };
 const monitor=find('.monitor');
 function changeProject(id){
  if(reduced.matches||!find('#work')||find('#work').hidden)return;
  const [from,to]=cuts[id]??cuts[find('#work').dataset.theme]??cuts.ananta;
  stop(monitor);
  play(monitor,[{clipPath:from},{clipPath:to}],610);
  const name=find('#projectName'),summary=find('#summary'),counter=find('#count'),actions=find('.description .actions');
  const selected=find('.choices button[aria-pressed=true] span');
  [name,summary,counter,actions,selected].forEach(stop);
  springIn(name,45,1);springIn(summary,115,.78);springIn(actions,175,.6);
  play(counter,[{opacity:.15,translate:'0 -76%',scale:'.86 1.08'},{opacity:1,translate:'0 15%',scale:'1.06 .94',offset:.55},{translate:'0 -6%',scale:'.98 1.03',offset:.78},{translate:'0 0',scale:'1 1'}],500);
  play(selected,[{scale:'.96 1.03'},{scale:'1.05 .98',offset:.38},{scale:'.99 1.01',offset:.67},{scale:'1 1'}],580);
  const img=find('#preview img');
  function reveal(){
   if(img!==find('#preview img'))return;
   stop(img);
   play(img,[{scale:id==='campus'?1.035:1.14},{scale:1}],840)
  }
  if(img.complete)reveal();else img.addEventListener('load',reveal,{once:true})
 }
 document.addEventListener('portfolio:project',event=>changeProject(event.detail));
 observeVisibility('#work');
 reveal('#work .featureHeader h2');
 onApproach(find('#work'),()=>changeProject(find('#work').dataset.theme));
 for(const [i,y] of [11,13,22,66,82,88,90].entries()){
  const streak=document.createElement('i');
  streak.style.cssText='--road:'+y+'%;--offset:'+(-i*.68)+'s';
  find('.racing').append(streak)
 }
}
