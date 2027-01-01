// Runs before first paint. No fake progress or dependency on the main app.
// The timeout/skip release the page even if a module request fails.
(()=>{
 const root=document.documentElement;
 if((location.hash&&location.hash!=='#home')||performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;
 root.classList.add('robot-boot');
 let finished=false,main,screen,timer,oldFocus,observer,usedKeyboard=false;
 function finish(reason){
  if(finished)return;
  finished=true;clearTimeout(timer);observer?.disconnect();
  screen=screen||document.getElementById('robotBoot');
  root.classList.remove('robot-boot');
  root.dataset.bootResult=reason;
  if(main)main.inert=false;
  if(screen)screen.setAttribute('aria-hidden','true');
  if(oldFocus?.isConnected&&oldFocus!==document.body&&oldFocus!==root)oldFocus.focus({preventScroll:true});
  else if(screen?.contains(document.activeElement)){
   if(usedKeyboard)document.querySelector('#home .brand')?.focus({preventScroll:true});
   else document.activeElement.blur();
  }
 }
 document.addEventListener('portfolio:robot-ready',()=>finish('ready'),{once:true});
 document.addEventListener('portfolio:robot-unavailable',()=>finish('fallback'),{once:true});
 timer=setTimeout(()=>finish('timeout'),12000);
 function mount(){
  if(finished)return true;
  screen=document.getElementById('robotBoot');main=document.getElementById('main');
  if(!screen||!main)return false;
  if(document.body.classList.contains('ready')){finish('ready');return true}
  oldFocus=document.activeElement;main.inert=true;
  screen.setAttribute('aria-hidden','false');
  document.getElementById('bootSkip').focus({preventScroll:true});
  return true;
 }
 // The main module graph can delay DOMContentLoaded; keep Skip usable now.
 observer=new MutationObserver(()=>{if(mount())observer.disconnect()});
 observer.observe(root,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',()=>{if(!screen&&!mount())finish('unavailable')},{once:true});
 document.addEventListener('click',e=>{if(!finished&&e.target.closest?.('#bootSkip'))finish('skipped')});
 document.addEventListener('keydown',e=>{
  if(finished)return;
  usedKeyboard=true;
  if(e.key==='Escape'){e.preventDefault();finish('skipped')}
  else if(e.key==='Tab'){e.preventDefault();document.getElementById('bootSkip')?.focus()}
 });
 window.addEventListener('pagehide',()=>finish('navigation'),{once:true});
})();
