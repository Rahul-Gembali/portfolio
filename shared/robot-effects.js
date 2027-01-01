import {find,stop,play} from './animation.js';
for(const sky of document.querySelectorAll('.embers')){
 const dust=document.createDocumentFragment();
 for(let i=0;i<28;i++){
  const ember=document.createElement('i');
  const duration=6+Math.random()*9;
  ember.style.cssText='--x:'+Math.random()*100+'%;--size:'+(1+Math.random()*2.4)+'px;--dx:'+(Math.random()-.5)*100+'px;--duration:'+duration+'s;--delay:-'+Math.random()*duration+'s';
  dust.append(ember)
 }
 sky.append(dust)
}
export function pulse(gallery){
 if(find('#pause')?.classList.contains('paused'))return;
 const ring=find((gallery?'.gallery':'.stageArt')+' .wake');
 stop(ring);
 play(ring,[{scale:.27,opacity:0},{scale:.61,opacity:.78,offset:.24},{scale:1.24,opacity:0}],1040,0,'cubic-bezier(.23,.6,.39,1)');
}
document.addEventListener('portfolio:ignite',e=>pulse(e.detail));
