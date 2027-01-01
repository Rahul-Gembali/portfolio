import {$,small,still,icon} from '../../shared/dom.js';
import {body,show,enlarge,projectLinks} from '../../shared/dialog.js';
import {milestones} from './data.js';
export function init(){
 function certificate(m){
  enlarge(m.title,m.image,m.stamp+' — '+m.subtitle+(m.redacted?' (roll number redacted)':''),()=>story(m),'Details');
 }
 function story(m){
  show(m.title,'<div class="prose storyText" style="--paper:'+m.paper+'">'+illustration(m.art)+'<span class="tag">'+m.stamp+'</span><h3>'+m.subtitle+'</h3><p>'+m.details+'</p>'+(m.image?'<button class="btn outline certificate-open">'+icon('expand')+'View certificate</button>':'')+(m.projectRepo?projectLinks(m.projectRepo,m.projectCta??'Explore project'):'')+'</div>');
  const open=body.querySelector('.certificate-open');
  if(open)open.onclick=()=>certificate(m);
 }
 function milestone(m){
  if(m.image)certificate(m);else story(m)
 }
 // Small original line illustrations for milestones without a scan.
 const art=[
  '<path d="M18 57 40 35h20l22 22-22 22H40zM18 57h64M50 35v44"/><g fill="currentColor"><path d="m50 47 8 10-8 10-8-10z"/></g>'+[[21,28],[79,28],[21,85],[79,85]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="17"/><circle r="12"/><path d="M-8 0H8M0-8V8"/></g>').join('')+'<path d="m32 40 18 17 18-17M32 74l18-17 18 17"/>',
  '<path d="M50 10 89 25v28q0 31-39 47Q11 84 11 53V25ZM50 18l32 12v23q0 26-32 39-32-13-32-39V30Z"/><g transform="translate(50 53)"><circle r="22"/><circle r="15"/><path d="M-31 0H31M0-31V31M-8 0l6 6 12-14"/></g>',
  '<g transform="rotate(-28 50 55)"><circle cx="50" cy="55" r="29"/><ellipse cx="50" cy="55" rx="48" ry="11"/><ellipse cx="50" cy="55" rx="54" ry="16"/><circle cx="92" cy="45" r="4" fill="currentColor"/><path d="M31 33Q51 27 68 34M23 68Q50 86 78 65"/></g><path d="M12 20h14M19 13v14M78 92h12M84 86v12M80 13v9M76 18h8"/>'
 ];
 const illustration=i=>'<svg class="artwork" viewBox="-6 0 112 112" aria-hidden="true">'+(art[i]??art[0])+'</svg>';
 const section=$('recognition'),deck=$('decks'),pagesNav=document.querySelector('.pages');
 const count=milestones.length;
 if(!count){section.hidden=true;return}
 section.dataset.count=count;
 if(count!==3)section.style.setProperty('--milestone-height',(100+count*67)+'svh');
 const cards=milestones.map((m,i)=>{
  const b=document.createElement('button');
  b.className='milestone'+(m.image?' has-certificate':'');b.style.setProperty('--paper',m.paper);
  b.innerHTML=m.image?'<span class="certificate-photo"><img loading="lazy" decoding="async" alt="" src="'+m.image+'"></span><span class="certificate-caption"><span><strong>'+m.title+'</strong><small>'+m.stamp+'</small></span><span class="certificate-expand" aria-hidden="true">'+icon('expand')+'</span></span>':
   illustration(m.art)+'<span class="stamp">0'+(i+1)+' &nbsp; / &nbsp; '+m.label+'</span>'+icon('expand')+'<strong>'+m.title+'</strong><span class="stamp">'+m.stamp+'</span>';
  b.setAttribute('aria-label',(m.image?'View certificate: ':'View milestone: ')+m.title);
  b.onclick=()=>milestone(m);deck.appendChild(b);
  const tab=document.createElement('button');
  tab.textContent=m.label;tab.setAttribute('aria-label','View '+m.label+' milestone');
  tab.onclick=()=>{
   if(still.matches||tab.getAttribute('aria-pressed')==='true')return milestone(m);
   const span=section.offsetHeight-section.firstElementChild.offsetHeight;
   const goal=count===3?(small.matches?[.145,.50,.85]:[.17,.46,.795])[i]:(i+.5)/count;
   window.scrollTo({top:scrollY+section.getBoundingClientRect().top+span*goal,behavior:'smooth'})
  };
  pagesNav.appendChild(tab);return b
 });
 const clamp=x=>Math.max(0,Math.min(x,1));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 let focusCard=-1;
 function syncMilestones(){
  const rect=section.getBoundingClientRect();
  if(!still.matches&&(rect.bottom<0||rect.top>innerHeight)){cards.forEach(c=>c.inert=true);return}
  const span=Math.max(1,rect.height-section.firstElementChild.offsetHeight);
  const progress=clamp(-rect.top/span);
  const phone=small.matches;
  // Begin the entrance during approach so the first card is readable at rest.
  const t=Math.max(-.14,Math.min(1.15,-rect.top/span));
  let next=-1;
  if(!still.matches){
   const orbit=-.24*Math.cos(progress*2*Math.PI);
   document.dispatchEvent(new CustomEvent('portfolio:orbit',{detail:orbit}));
   section.style.setProperty('--travel',progress);
   section.style.setProperty('--orbit',(progress*106-40)+'deg');
   section.style.setProperty('--approach',smooth((t+.16)/.19));
   next=count===3?(progress<(phone ? .325:.315)?0:progress<(phone ? .665:.61)?1:2):Math.min(count-1,Math.floor(progress*count));
  }
  if(next!==focusCard){
   focusCard=next;section.dataset.story=String(next);
   section.style.setProperty('--glow',milestones[next]?.glow??milestones[next]?.paper??'#ffc400');
   document.dispatchEvent(new CustomEvent('portfolio:story',{detail:next}))
  }
  cards.forEach((card,i)=>{
    if(still.matches){card.removeAttribute('style');card.style.setProperty('--paper',milestones[i].paper);card.inert=false;return}
    const start=count===3?(phone?[-.10,.26,.60]:[-.12,.16,.48])[i]:(i-.32)/count;
    const end=count===3?(phone?[.375,.715,1.10]:[.49,.77,1.13])[i]:(i+1.27)/count;
    const entry=smooth((t-start)/((phone ? .122:.17)*3/count));
    const leave=smooth(1+(t-end)/((phone ? .104:.165)*3/count));
    const side=i%2===1?1:-1;
    const dist=phone?(1-entry)*35+leave*92:(innerWidth>1000?30.8:32)*entry+leave*46;
    const turn=side*((1-entry)*59+leave*39);
    const y=phone?(1-entry)*-25+leave*14:(i%2===1?4:-3)+(1-entry)*5-leave*9;
    const strength=smooth(entry*1.6)*(1-smooth((leave-.22)/.78));
    const scale=.31+.69*entry+leave*.85;
    card.style.transform='translate(-50%,-50%) translate3d('+side*dist+'vw,'+y+'svh,0) perspective(950px) rotateY('+(-turn)+'deg) rotateZ('+(side*(-4*(1-entry)+leave*12))+'deg) scale('+scale+')';
    card.style.opacity=strength;card.style.zIndex=entry>.7?2:0;
    card.inert=strength<.6||entry<.7;
    card.style.pointerEvents=card.inert?'none':'auto';
    pagesNav.children[i].setAttribute('aria-pressed',String(i===next))
  })
 }
 let pending=false;
 function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;syncMilestones()})}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 still.addEventListener('change',schedule);syncMilestones();
}
