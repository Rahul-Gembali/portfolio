// All effects use local media. The page remains usable without this module.
const find=selector=>document.querySelector(selector);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=v=>Math.min(1,Math.max(0,v));
const ease='cubic-bezier(.19,.82,.23,1)';
const running=new Set();
function play(el,frames,ms,delay=0,easing=ease){
 if(!el||reduced.matches)return;
 const a=el.animate(frames,{duration:ms,delay,easing,fill:'backwards'});
 running.add(a);
 a.onfinish=a.oncancel=()=>running.delete(a);
 return a
}
function stop(el){
 for(const a of running)if(a.effect?.target===el)a.cancel()
}
const visibility=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('onscreen',e.isIntersecting)
});
document.querySelectorAll('.hero,#work,.gallery,#archive,footer').forEach(el=>visibility.observe(el));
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
function pulse(gallery){
 if(find('#pause').classList.contains('paused'))return;
 const ring=find((gallery?'.gallery':'.stageArt')+' .wake');
 stop(ring);
 play(ring,[{scale:.27,opacity:0},{scale:.61,opacity:.78,offset:.24},{scale:1.24,opacity:0}],1040,0,'cubic-bezier(.23,.6,.39,1)');
}
document.addEventListener('portfolio:ignite',e=>pulse(e.detail));
document.addEventListener('portfolio:story',e=>{
 if(e.detail<0)return;
 pulse(true);
 const icon=document.querySelectorAll('.milestone .artwork')[e.detail];
 stop(icon);
 play(icon,[{rotate:'-16deg',scale:.54,opacity:.1},{rotate:'0deg',scale:1,opacity:.4}],770)
});

// Cut to the newly selected project without displaying the previous image.
const cuts={
 ananta:['polygon(-30% 0,20% 0,-10% 100%,-60% 100%)','polygon(-30% 0,135% 0,105% 100%,-60% 100%)'],
 kestrel:['circle(1% at 50% 50%)','circle(76% at 50% 50%)'],
 campus:['inset(0 0 98% 0 round 9px)','inset(0 0 0% 0 round 9px)']
};
const monitor=find('.monitor');
function changeProject(id){
 if(reduced.matches)return;
 const [from,to]=cuts[id];
 stop(monitor);
 play(monitor,[{clipPath:from},{clipPath:to}],610);
 const caption=find('.description'),counter=find('#count');
 stop(caption);stop(counter);
 play(caption,[{opacity:0,translate:'0 15px'},{opacity:1,translate:'0 0'}],430,80);
 play(counter,[{opacity:0,translate:'0 -75%'},{opacity:1,translate:'0 0'}],390);
 const img=find('#preview img');
 function reveal(){
  if(img!==find('#preview img'))return;
  stop(img);
  play(img,[{scale:id==='campus'?1.035:1.14},{scale:1}],840)
 }
 if(img.complete)reveal();else img.addEventListener('load',reveal,{once:true})
}
document.addEventListener('portfolio:project',event=>changeProject(event.detail));
const appear=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  appear.unobserve(e.target);
  if(e.target.id==='work')changeProject(e.target.dataset.theme);
  else if(e.target.id==='contact'){
   play(e.target.querySelector('h2'),[{clipPath:'inset(0 100% 0 -6%)'},{clipPath:'inset(0 -6% 0 -6%)'}],860)
  }else{
   play(e.target,[{opacity:.15,translate:'0 24px',rotate:'1deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],520,Number(e.target.dataset.delay||0))
  }
 }
},{threshold:.12});
document.querySelectorAll('#work,#contact,#archive .sectionTop,.journeyGrid>div:first-child,.gallery h2').forEach(el=>appear.observe(el));

// Lay out the archived F1 frames in a single small WebP. Defer its download
// until the archive approaches. Keep the original still for reduced data/motion.
const projects=find('#projects'),timeline=find('.timeline');
const sheet=new Image();
let ready=false,near=false,car,scrollJob=0,last=-1,hoverFrame=null;
function loadCar(){
 if(!near||!car||reduced.matches||navigator.connection?.saveData||sheet.src)return;
 sheet.onload=()=>{ready=true;update()};
 sheet.src='assets/pitlane.webp'
}
function bindCards(){
 for(const [i,button] of [...projects.children].entries()){
  button.dataset.delay=(i%3)*58;appear.observe(button)
 }
 car=projects.querySelector('.thumb.f1');
 hoverFrame=null;last=-1;loadCar();
 if(car){
  car.addEventListener('pointermove',e=>{
   if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
   const r=car.getBoundingClientRect();
   hoverFrame=clamp((e.clientX-r.left)/r.width);update()
  });
  car.addEventListener('pointerleave',()=>{hoverFrame=null;update()})
 }
 update()
}
new MutationObserver(records=>{
 for(const r of records)for(const el of r.removedNodes)if(el.nodeType===1)appear.unobserve(el);
 bindCards()
}).observe(projects,{childList:true});
const nearArchive=new IntersectionObserver(([entry])=>{
 near=entry.isIntersecting;loadCar();update()
},{rootMargin:'380px'});
nearArchive.observe(projects);
function scrub(){
 scrollJob=0;
 if(reduced.matches)return;
 const t=timeline.getBoundingClientRect(),vh=innerHeight;
 if(t.bottom>0&&t.top<vh){
  const line=clamp((vh*.72-t.top)/t.height);
  timeline.style.setProperty('--read',line);
  for(const entry of timeline.children)entry.classList.toggle('reached',entry.getBoundingClientRect().top<=vh*.72);
 }
 if(near&&ready&&car){
  const rect=car.getBoundingClientRect();
  const fraction=hoverFrame??clamp((vh-rect.top)/(vh*.81+rect.height*.25));
  const frame=Math.round(fraction*15);
  if(last===frame)return;
  car.style.backgroundPosition=(frame%4)*100/3+'% '+Math.floor(frame/4)*100/3+'%';
  car.classList.add('scrubbing');last=frame;
 }
}
function update(){if(!scrollJob&&!reduced.matches)scrollJob=requestAnimationFrame(scrub)}
bindCards();
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
reduced.addEventListener('change',()=>{
 if(reduced.matches){
  for(const a of running)a.cancel();
  car?.classList.remove('scrubbing');last=-1
 }else{loadCar();update()}
});

for(const [i,y] of [11,13,22,66,82,88,90].entries()){
 const streak=document.createElement('i');
 streak.style.cssText='--road:'+y+'%;--offset:'+(-i*.68)+'s';
 find('.racing').append(streak)
}
