import {find,clamp,reduced,fine,appear,reveal,observeVisibility} from '../../shared/animation.js';
export function motion(){
 observeVisibility('#archive');
 reveal('#archive .sectionTop h2');
 reveal('#archive .filters')
 // Lay out the archived F1 frames in a single small WebP. Defer its download
 // until the archive approaches. Keep the original still for reduced data/motion.
 const projects=find('#projects');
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
 const vh=innerHeight;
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
   car?.classList.remove('scrubbing');last=-1
  }else{loadCar();update()}
 });
}
