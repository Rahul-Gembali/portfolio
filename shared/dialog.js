import {$,pages,source,icon} from './dom.js';
export const dialog=$('detail'),body=$('detailBody');
let lastFocus=null;
export function show(title,contents,zoom=false){
 if(!dialog.open)lastFocus=document.activeElement;
 $('detailTitle').textContent=title;
 dialog.classList.remove('playing');
 dialog.classList.toggle('lightbox',zoom);
 body.innerHTML=contents;
 if(!dialog.open){dialog.showModal();document.dispatchEvent(new CustomEvent('portfolio:dialog',{detail:true}))}
 dialog.scrollTop=0;
 $('dismiss').focus({preventScroll:true})
}
$('dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{
 dialog.classList.remove('playing');body.replaceChildren();
 document.dispatchEvent(new CustomEvent('portfolio:dialog',{detail:false}));
 lastFocus?.focus({preventScroll:true})
};
export function enlarge(title,image,alt,back,backLabel='Back'){
 show(title,'<div class="lens"><img alt=""></div><div class="lensTools">'+(back?'<button id="back">Back</button>':'')+'<button id="out" aria-label="Zoom out">−</button><span id="percent" aria-live="polite"></span><button id="in" aria-label="Zoom in">+</button></div>',true);
 const lens=body.querySelector('.lens'),img=lens.firstChild;
 img.src=image;img.alt=alt;
 let level=1;
 function set(value){
   const x=(lens.scrollLeft+lens.clientWidth/2)/Math.max(1,lens.scrollWidth);
   const y=(lens.scrollTop+lens.clientHeight/2)/Math.max(1,lens.scrollHeight);
   level=Math.min(4,Math.max(1,value));lens.classList.toggle('expanded',level>1);
   lens.style.setProperty('--magnification',level*100+'%');
   lens.scrollLeft=x*lens.scrollWidth-lens.clientWidth/2;
   lens.scrollTop=y*lens.scrollHeight-lens.clientHeight/2;
   $('percent').textContent=Math.round(level*100)+'%';$('out').disabled=level===1;$('in').disabled=level===4
 }
 if(back){$('back').textContent=backLabel;$('back').onclick=back}
 $('in').onclick=()=>set(level+.5);$('out').onclick=()=>set(level-.5);
 img.onclick=()=>set(level===1?2:1);
 set(1)
}
export function projectLinks(repo,cta){
 return '<div class="actions"><a class="btn hot" href="'+pages+repo+'/" target="_blank" rel="noopener">'+cta+'</a><a class="btn outline" href="'+source+repo+'" target="_blank" rel="noopener">'+icon('git')+'Source</a></div>'
}
export function imageButton(id,title){
 return '<button class="dialogImg" aria-label="Enlarge preview"><img src="assets/'+id+'.webp" alt="'+title+' preview"></button>'
}
export function liveProject(title,repo){
 const url=pages+repo+'/';
 show(title,'<div class="livePane"><p role="status">Opening '+title+'…</p></div><div class="liveBar"><button id="reload">Reload</button><a href="'+url+'" target="_blank" rel="noopener">Open in new tab '+icon('arrow')+'</a></div>');
 dialog.classList.add('playing');
 const pane=body.querySelector('.livePane'),message=pane.firstElementChild;
 function load(){
  const frame=document.createElement('iframe');
  frame.title=title+' live preview';
  frame.allow='fullscreen; gamepad';
  frame.allowFullscreen=true;
  message.hidden=false;message.textContent='Opening '+title+'…';
  frame.onload=()=>{if(frame.isConnected){message.hidden=true;frame.classList.add('loaded')}};
  frame.src=url;
  pane.querySelector('iframe')?.remove();pane.append(frame);
  setTimeout(()=>{if(frame.isConnected&&!message.hidden)message.textContent='Still loading. You can open the project in a new tab below.'},10000)
 }
 $('reload').onclick=load;load()
}
