import {$,small,still,icon} from '../../shared/dom.js';
import {body,show,enlarge,projectLinks,imageButton} from '../../shared/dialog.js';
import {vault} from './vault-data.js';
import {flight,SPACING,READ_DEPTH,MAX_DEPTH,smooth} from './flight.js';
import {layoutFrame} from '../../shared/frame.js';
import {warp} from './warp.js';
import {springPills} from '../../shared/springs.js';

const art=[
 '<path d="M18 57 40 35h20l22 22-22 22H40zM18 57h64M50 35v44"/><path d="M50 40v34M33 57h34"/>',
 '<path d="M50 10 89 25v28q0 31-39 47Q11 84 11 53V25ZM50 18l32 12v23q0 26-32 39-32-13-32-39V30Z"/><circle cx="50" cy="53" r="17"/>',
 '<g transform="rotate(-28 50 55)"><circle cx="50" cy="55" r="29"/><ellipse cx="50" cy="55" rx="48" ry="11"/><ellipse cx="50" cy="55" rx="54" ry="16"/><circle cx="92" cy="45" r="4" fill="currentColor"/><path d="M31 33Q51 27 68 34M23 68Q50 86 78 65"/></g><path d="M12 20h14M19 13v14M78 92h12M84 86v12M80 13v9M76 18h8"/>'
];
const illustration=i=>'<svg class="artwork" viewBox="-6 0 112 112" aria-hidden="true">'+(art[i]??art[2])+'</svg>';
const description=m=>m.kind==='certificate'?'View certificate: ':m.kind==='project'?'View project: ':'View activity: ';
const clamp=x=>Math.max(0,Math.min(1,x));

export function init(){
 const section=$('recognition'),stage=section.querySelector('.gallery'),deck=$('decks'),rail=section.querySelector('.vault-rail'),pagesNav=section.querySelector('.pages'),browse=$('vaultBrowse');
 const count=vault.length;
 if(!count){section.hidden=true;return}
 section.dataset.count=count;
 // Roughly half a screen per record: enough time to read, without requiring
 // a separate full-page pause for every item.
 section.style.setProperty('--milestone-height',(100+Math.max(1,count-1)*49)+'svh');
 const stars=warp(section.querySelector('.vault-warp'));
 const portal=stage.querySelector('.galleryArt'),ring=portal.querySelector('i'),track=stage.querySelector('.track');

 function certificate(m){
  enlarge(m.title,m.image,m.stamp+' — '+m.subtitle+(m.redacted?' (roll number redacted)':''),()=>story(m),'Details')
 }
 function story(m){
  show(m.title,'<div class="prose storyText" style="--paper:'+m.paper+'">'+illustration(m.art)+'<span class="tag">'+m.stamp+'</span><h3>'+m.subtitle+'</h3><p>'+m.details+'</p>'+(m.image?'<button class="btn outline certificate-open">'+icon('expand')+'View certificate</button>':'')+(m.projectRepo?projectLinks(m.projectRepo,m.projectCta??'Explore project'):'')+'</div>');
  const open=body.querySelector('.certificate-open');if(open)open.onclick=()=>certificate(m)
 }
 function project(m){
  show(m.title,imageButton(m.id,m.title)+'<div class="prose"><span class="tag">'+m.category+' project</span><p>'+m.details+'</p>'+projectLinks(m.projectRepo,'Open project')+'</div>');
  body.querySelector('.dialogImg').onclick=()=>enlarge(m.title,m.image,m.title+' preview',()=>project(m),'Details')
 }
 function open(m){
  if(m.kind==='project')project(m);
  else if(m.kind==='certificate')certificate(m);
  else story(m)
 }
 function directory(){
  show('The Vault','<div class="vault-directory">'+vault.map((m,i)=>'<button type="button" data-record="'+i+'" class="vault-directory-card" aria-label="'+description(m)+m.title+'"><span class="vault-directory-thumb">'+(m.image?'<img loading="lazy" decoding="async" alt="" src="'+m.image+'">':illustration(m.art))+'</span><span><strong>'+m.title+'</strong><small>'+m.stamp+'</small></span>'+icon('arrow')+'</button>').join('')+'</div>');
  body.querySelectorAll('[data-record]').forEach(el=>el.onclick=()=>open(vault[Number(el.dataset.record)]))
 }
 browse.querySelector('span').textContent='All '+count;browse.onclick=directory;

 const cards=vault.map((m,i)=>{
  const b=document.createElement('button');
  b.type='button';b.className='milestone '+(m.kind==='certificate'?'has-certificate':m.kind==='project'?'vault-project':'activity-card');
  b.dataset.kind=m.kind;b.style.setProperty('--paper',m.paper);
  b.innerHTML=(m.image?'<span class="certificate-photo"><img loading="lazy" decoding="async" alt="" src="'+m.image+'"></span>':
   '<span class="certificate-photo activity-art">'+illustration(m.art)+'</span>')+
   '<span class="certificate-caption"><span><strong>'+m.title+'</strong><small>'+m.stamp+'</small></span><span class="certificate-expand" aria-hidden="true">'+icon(m.kind==='activity'?'arrow':'expand')+'</span></span>';
  b.setAttribute('aria-label',description(m)+m.title);b.onclick=()=>open(m);deck.appendChild(b);
  const tab=document.createElement('button');tab.type='button';tab.textContent=m.label;tab.setAttribute('aria-label',description(m)+m.title);tab.onclick=()=>open(m);pagesNav.appendChild(tab);
  return b
 });
 const tabs=[...pagesNav.querySelectorAll('button')],chips=springPills(pagesNav,1);
 // Let the hero load first; warm all the small local previews on approach so
 // the first frame of every card already contains the real image.
 const preload=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  preload.disconnect();cards.forEach(card=>{const img=card.querySelector('img');if(img)img.loading='eager'})
 },{rootMargin:'1100px'});preload.observe(section);
 let focused=-1,paused=false,staticMode=false,baseSize=0,lastProgress=-1,lastApproach=-1;
 let activeCards=new Set();
 function focus(index){
  if(index===focused)return;
  const item=tabs[index],left=item?item.offsetLeft-(rail.clientWidth-item.offsetWidth)/2:0;
  if(focused>=0)tabs[focused]?.classList.remove('is-current');
  focused=index;
  section.dataset.story=String(index);section.style.setProperty('--glow',vault[index].paper);
  item?.classList.add('is-current');
  chips.set([index]);
  if(item)rail.scrollTo({left,behavior:still.matches?'instant':'smooth'});
  document.dispatchEvent(new CustomEvent('portfolio:story',{detail:index}));
 }
 function hideCard(card){
  if(card.dataset.depth==='hidden')return;
  card.style.visibility='hidden';card.inert=true;card.style.pointerEvents='none';card.dataset.depth='hidden'
 }
 function sync(){
  if(paused)return;
  const rect=section.getBoundingClientRect();
  if(still.matches){
   if(!staticMode){staticMode=true;tabs[focused]?.classList.remove('is-current');focused=-1;activeCards.clear();lastProgress=lastApproach=-1; baseSize=0;deck.style.removeProperty('--vault-card-width');cards.forEach((card,i)=>{card.removeAttribute('style');card.style.setProperty('--paper',vault[i].paper);card.inert=false;delete card.dataset.depth});}
   return
  }
  if(staticMode){staticMode=false;cards.forEach(hideCard)}
  if(rect.bottom<0||rect.top>innerHeight){
   for(const i of activeCards)hideCard(cards[i]);activeCards.clear();
   return
  }
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const span=Math.max(1,rect.height-h);
  const progress=clamp(-rect.top/span);
  const phone=small.matches;
  const approach=smooth(1-rect.top/(innerHeight*.80));
  const departure=smooth((-rect.top-span)/(innerHeight*.92));
  // A card enters at u=0, crosses the reading plane, then streaks past
  // the viewer. Adjacent records overlap continuously but are staggered.
  const cursor=READ_DEPTH+progress*Math.max(0,count-1)*SPACING-(1-approach)*.78+departure*.62;
  const active=Math.max(0,Math.min(count-1,Math.round((cursor-READ_DEPTH)/SPACING)));
  const baseWidth=phone?Math.min(.46*w,255):Math.min(.242*w,365);
  // Reads first, followed by narrow style updates on the actual targets.
  // Avoid inherited properties on the whole gallery on every scroll frame.
  focus(active);
  if(baseWidth!==baseSize){baseSize=baseWidth;deck.style.setProperty('--vault-card-width',baseWidth+'px')}
  if(progress!==lastProgress){
   lastProgress=progress;
   track.style.transform='scaleX('+progress+')';
   ring.style.rotate=(progress*152-40)+'deg';
   document.dispatchEvent(new CustomEvent('portfolio:orbit',{detail:Math.sin(progress*Math.PI*3)*.105}))
  }
  if(approach!==lastApproach){lastApproach=approach;portal.style.opacity=approach}
  stars.render(cursor,phone,approach,w,h);
  // At most five depth slots intersect the flight interval, independent of
  // the total size of the archive. Only these receive transform updates.
  const first=Math.max(0,Math.ceil((cursor-MAX_DEPTH)/SPACING));
  const last=Math.min(count-1,Math.floor(cursor/SPACING));
  const next=new Set();
  for(let i=first;i<=last;i++){
   const card=cards[i],u=cursor-i*SPACING;
   const aspect=vault[i].kind==='project'?(phone?1.22:1.45):(phone?1.13:1.25);
   const shot=flight(i,u,phone,w,h,baseWidth,aspect);
   if(!shot)continue;
   next.add(i);
   const {x,y,zoom,tilt,yaw,front,clickable}=shot;
   if(!activeCards.has(i)){card.style.visibility='visible';card.style.opacity='1'}
   card.style.transform='translate(-50%,-50%) translate3d('+((x-.5)*w)+'px,'+((y-.5)*h)+'px,0) perspective(1000px) rotateY('+yaw+'deg) rotateZ('+tilt+'deg) scale('+zoom+')';
   const z=String(front?16+Math.round(clamp(u)*19):2+Math.round(clamp(u)*6));
   if(card.style.zIndex!==z)card.style.zIndex=z;
   const depth=front?'front':'rear';
   if(card.dataset.depth!==depth)card.dataset.depth=depth;
   if(card.dataset.route!==shot.exit)card.dataset.route=shot.exit;
   if(card.inert===clickable){card.inert=!clickable;card.style.pointerEvents=clickable?'auto':'none'}
  }
  for(const i of activeCards)if(!next.has(i))hideCard(cards[i]);
  activeCards=next
 }
 function schedule(){layoutFrame(sync)}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 still.addEventListener('change',schedule);small.addEventListener('change',schedule);
 document.addEventListener('portfolio:dialog',e=>{paused=e.detail;if(!paused)schedule()});
 // Before the stage approaches, keep every card occluded and inert.
 if(!still.matches)cards.forEach(hideCard);
 sync()
}
