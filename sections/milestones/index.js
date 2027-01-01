import {$,small,still,icon} from '../../shared/dom.js';
import {body,show,enlarge,projectLinks} from '../../shared/dialog.js';
import {milestones} from './data.js';
import {springPills} from '../../shared/springs.js';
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
 const section=$('recognition'),deck=$('decks'),pagesNav=section.querySelector('.pages');
 const count=milestones.length,pairs=Math.ceil(count/2);
 if(!count){section.hidden=true;return}
 section.dataset.count=count;
 section.style.setProperty('--milestone-height',(100+Math.max(1,pairs-1)*115)+'svh');
 const cards=milestones.map((m,i)=>{
  const b=document.createElement('button');
  b.type='button';b.className='milestone '+(m.image?'has-certificate':'activity-card');
  b.style.setProperty('--paper',m.paper);
  b.innerHTML=(m.image?'<span class="certificate-photo"><img loading="eager" decoding="async" alt="" src="'+m.image+'"></span>':
   '<span class="certificate-photo activity-art">'+illustration(m.art)+'</span>')+
   '<span class="certificate-caption"><span><strong>'+m.title+'</strong><small>'+m.stamp+'</small></span><span class="certificate-expand" aria-hidden="true">'+icon(m.image?'expand':'arrow')+'</span></span>';
  b.setAttribute('aria-label',(m.image?'View certificate: ':'View activity: ')+m.title);
  b.onclick=()=>milestone(m);deck.appendChild(b);
  const tab=document.createElement('button');tab.type='button';
  tab.textContent=m.label;tab.setAttribute('aria-label',(m.image?'View certificate: ':'View activity: ')+m.title);
  // Direct access stays available even when a flight card is behind the robot.
  tab.onclick=()=>milestone(m);
  pagesNav.appendChild(tab);return b
 });
 const chips=springPills(pagesNav,2);
 const clamp=x=>Math.max(0,Math.min(x,1));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 let focusPair=-1;
 function syncMilestones(){
  const rect=section.getBoundingClientRect();
  if(still.matches){
   cards.forEach((card,i)=>{card.removeAttribute('style');card.style.setProperty('--paper',milestones[i].paper);card.inert=false});
   return
  }
  if(rect.bottom<0||rect.top>innerHeight)return;
  const span=Math.max(1,rect.height-section.firstElementChild.offsetHeight);
  const progress=clamp(-rect.top/span);
  const phone=small.matches;
  const approach=smooth(1-rect.top/(innerHeight*.70));
  const departure=smooth((-rect.top-span)/(innerHeight*.78));
  const wave=progress*Math.max(0,pairs-1)-(1-approach)*.90+departure*1.04;
  const pair=Math.max(0,Math.min(pairs-1,Math.round(wave)));
  section.style.setProperty('--travel',progress);
  section.style.setProperty('--orbit',(progress*106-40)+'deg');
  section.style.setProperty('--approach',approach);
  document.dispatchEvent(new CustomEvent('portfolio:orbit',{detail:Math.sin(progress*2*Math.PI)*.105}));
  if(pair!==focusPair){
   focusPair=pair;section.dataset.story=String(pair*2);
   chips.set([pair*2,pair*2+1]);
   document.dispatchEvent(new CustomEvent('portfolio:story',{detail:pair*2}))
  }
  // A continuous, overlapping pair of perspective conveyors. Cards begin at
  // shoulder height behind the suit, emerge on both sides, then fly out.
  // Portrait phones use diagonal lanes, so two scans fit side by side below the face.
  cards.forEach((card,i)=>{
    const side=i%2?1:-1;
    const u=.49+(wave-Math.floor(i/2))*.50+(side<0?.023:-.023);
    const entry=smooth((u+.025)/.28);
    const exit=smooth((u-.59)/.44);
    const emerging=smooth((u-.10)/.42);
    const opacity=entry*(1-smooth((u-.86)/.22));
    const distance=phone?7+emerging*19+exit*50:9+emerging*25+exit*34;
    const vertical=phone?-18+emerging*32+exit*9:-13+emerging*16+exit*11+side*2;
    const zoom=.32+.68*emerging+.40*exit;
    const turn=side*(32*(1-emerging)-13*exit);
    const tilt=side*(-5*(1-emerging)+9*exit);
    card.style.transform='translate(-50%,-50%) translate3d('+side*distance+'vw,'+vertical+'svh,0) perspective(900px) rotateY('+turn+'deg) rotateZ('+tilt+'deg) scale('+zoom+')';
    card.style.opacity=opacity;
    card.style.zIndex=String(u<.22?1:Math.round(5+clamp(u)*20));
    const clickable=opacity>.55&&u>.19&&u<.93;
    card.inert=!clickable;
    card.style.pointerEvents=clickable?'auto':'none';
    pagesNav.children[i].classList.toggle('is-current',Math.floor(i/2)===pair)
  })
 }
 let pending=false;
 function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;syncMilestones()})}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 still.addEventListener('change',schedule);small.addEventListener('change',schedule);syncMilestones();
}
