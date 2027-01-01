// Tiny, dependency-free elastic motion primitives. All animation is opt-in
// via section modules; a reduced-motion visitor receives the final state.
import {play,stop,reduced} from './animation.js';

const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function spring(t){
 if(t<=0)return 0;if(t>=1)return 1;
 return 1-Math.exp(-7.2*t)*(Math.cos(13*t)+(7.2/13)*Math.sin(13*t))
}
export function pop(el,delay=0,amount=1){
 if(!el||reduced.matches)return;
 stop(el);
 play(el,[
  {scale:'1 1',rotate:'0deg',offset:0},
  {scale:(1+.075*amount)+' '+(1-.055*amount),rotate:(-1.7*amount)+'deg',offset:.24},
  {scale:(1-.025*amount)+' '+(1+.038*amount),rotate:(.8*amount)+'deg',offset:.49},
  {scale:(1+.012*amount)+' 1',rotate:(-.28*amount)+'deg',offset:.73},
  {scale:'1 1',rotate:'0deg',offset:1}
 ],480,delay,'cubic-bezier(.25,.65,.35,1)')
}

// One track per active item, with responsive measured geometry. Two tracks
// serve the paired milestone controls; one serves the archive filters.
// Retarget from the current *rendered* position if the visitor scrolls fast.
export function springPills(group,slots=1){
 const buttons=[...group.querySelectorAll(':scope > button')];
 const pills=Array.from({length:slots},()=>{
  const node=document.createElement('span');
  node.className='spring-indicator';node.setAttribute('aria-hidden','true');node.hidden=true;
  group.append(node);return node
 });
 group.classList.add('spring-pills');
 let active=[],targets=[],last=[];
 const rectFor=b=>b&&b.offsetWidth&&b.offsetHeight?{
  x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight
 }:null;
 function move(node,target,index,animate){
  if(!target){node.hidden=true;stop(node);last[index]=null;return}
  const prev=last[index];
  if(prev&&Object.keys(target).every(k=>prev[k]===target[k])&&!node.hidden)return;
  let initial=null;
  if(prev&&!node.hidden){
   const matrix=new DOMMatrixReadOnly(getComputedStyle(node).transform);
   initial={x:matrix.m41,y:matrix.m42,w:node.offsetWidth*matrix.m11,h:node.offsetHeight*matrix.m22}
  }
  stop(node);node.hidden=false;
  node.style.width=target.w+'px';node.style.height=target.h+'px';
  const end='translate3d('+target.x+'px,'+target.y+'px,0) scale(1,1)';
  node.style.transform=end;last[index]=target;
  if(!initial||!animate||reduced.matches)return;
  const dx=target.x-initial.x,dy=target.y-initial.y,distance=Math.hypot(dx,dy);
  const maxOvershoot=1+Math.min(.18,12/Math.max(1,distance));
  const frames=Array.from({length:37},(_,i)=>{
   const t=i/36,progress=clamp(spring(t),0,maxOvershoot);
   const stretch=Math.sin(Math.PI*clamp(t*2.5,0,1))*.13;
   let w=Math.max(2,mix(initial.w,target.w,progress)),h=Math.max(2,mix(initial.h,target.h,progress));
   const cx=mix(initial.x+initial.w/2,target.x+target.w/2,progress),cy=mix(initial.y+initial.h/2,target.y+target.h/2,progress);
   if(Math.abs(dx)>=Math.abs(dy)){w*=1+stretch;h*=1-stretch*.55}
   else{h*=1+stretch;w*=1-stretch*.55}
   return {offset:t,transform:'translate3d('+(cx-w/2)+'px,'+(cy-h/2)+'px,0) scale('+w/target.w+','+h/target.h+')'}
  });
  play(node,frames,560,0,'linear')
 }
 function layout(animate=false){
  targets=pills.map((_,i)=>rectFor(active[i]));
  // Read all geometry first, then apply the new positions.
  pills.forEach((p,i)=>move(p,targets[i],i,animate));
 }
 function set(indices){
  const next=indices.map(i=>buttons[i]).filter(Boolean);
  if(next.length===active.length&&next.every((el,i)=>el===active[i]))return;
  const previous=active;
  active=next;layout(true);
  active.forEach((el,i)=>{if(!previous.includes(el))pop(el,i*45,.72)})
 }
 const ro=new ResizeObserver(()=>layout(false));
 ro.observe(group);buttons.forEach(b=>ro.observe(b));
 reduced.addEventListener('change',()=>{pills.forEach(stop);layout(false)});
 document.fonts?.ready.then(()=>layout(false));
 return {set}
}
