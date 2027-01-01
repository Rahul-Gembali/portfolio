import {play,stop,observeVisibility,reveal} from '../../shared/animation.js';
import {pop} from '../../shared/springs.js';
import {pulse} from '../../shared/robot-effects.js';
export function motion(){
 document.addEventListener('portfolio:story',e=>{
  if(e.detail<0)return;
  pulse(true);
  const cards=document.querySelectorAll('.milestone');
  [cards[e.detail],cards[e.detail+1]].forEach((card,i)=>{if(card)pop(card.querySelector('.certificate-caption strong'),70+i*65,.7)});
  pop(document.querySelector('.gallery h2 span'),0,.85);
  const icon=document.querySelectorAll('.milestone')[e.detail]?.querySelector('.artwork');
  stop(icon);
  play(icon,[{rotate:'-16deg',scale:.54,opacity:.1},{rotate:'0deg',scale:1,opacity:.4}],770)
 });
 observeVisibility('.gallery');
 reveal('.gallery h2');
}
