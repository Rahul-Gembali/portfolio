import {play,stop,observeVisibility,reveal} from '../../shared/animation.js';
import {pop} from '../../shared/springs.js';
import {pulse} from '../../shared/robot-effects.js';
export function motion(){
 const cards=[...document.querySelectorAll('.milestone')],accent=document.querySelector('.gallery h2 span');
 document.addEventListener('portfolio:story',e=>{
  if(e.detail<0)return;
  pulse(true);
  if(cards[e.detail])pop(cards[e.detail].querySelector('.certificate-caption strong'),65,.7);
  pop(accent,0,.85);
  const icon=cards[e.detail]?.querySelector('.artwork');
  stop(icon);
  play(icon,[{rotate:'-16deg',scale:.54,opacity:.1},{rotate:'0deg',scale:1,opacity:.4}],770)
 });
 observeVisibility('.gallery');
 reveal('.gallery h2');
}
