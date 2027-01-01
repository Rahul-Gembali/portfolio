// Fullscreen the whole document, never only the robot canvas. Browser
// restrictions (e.g. embedded iOS viewers) are reported rather than faked.
const root=document.documentElement;
const hero=document.getElementById('fullscreenHero');
const dock=document.getElementById('fullscreenDock');
const status=document.getElementById('fullscreenStatus');
const controls=[hero,dock].filter(Boolean);
let timer=0,pending=false;
const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
function sync(){
 const active=Boolean(fullscreenElement());
 for(const control of controls){
  const label=active?'Exit fullscreen':'Enter fullscreen';
  control.setAttribute('aria-label',label);
  control.setAttribute('aria-pressed',String(active));
  control.title=label;
  control.querySelector('use').setAttribute('href',active?'#contract':'#expand')
 }
}
function notice(message){
 clearTimeout(timer);status.textContent=message;status.hidden=false;
 timer=setTimeout(()=>{status.hidden=true},4200)
}
async function toggle(){
 if(pending)return;
 pending=true;
 try{
  if(fullscreenElement()){
   const exit=document.exitFullscreen||document.webkitExitFullscreen;
   if(!exit)throw new Error('Cannot exit fullscreen');
   await exit.call(document)
  }else{
   const request=root.requestFullscreen||root.webkitRequestFullscreen;
   if(!request||document.fullscreenEnabled===false&&!root.webkitRequestFullscreen){
    notice('Fullscreen isn’t available in this browser. Try opening the portfolio in your browser’s full app.');return
   }
   // Must be invoked directly in the click handler, while user activation lasts.
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
   else await root.webkitRequestFullscreen()
  }
 }catch{
  notice('Fullscreen was blocked by this browser. You can still browse the portfolio normally.')
 }finally{pending=false;sync()}
}
function visibility(showDock){
 if(dock){const focused=document.activeElement===dock;dock.hidden=!showDock;if(focused&&!showDock)hero?.focus({preventScroll:true})}
}
controls.forEach(button=>button.addEventListener('click',toggle));
document.addEventListener('fullscreenchange',sync);
document.addEventListener('webkitfullscreenchange',sync);
if(hero){
 hero.hidden=false;
 const header=hero.closest('header');
 if(header){
  const observer=new IntersectionObserver(([entry])=>visibility(!entry.isIntersecting));
  observer.observe(header)
 }else visibility(false)
}else visibility(true);
sync();
