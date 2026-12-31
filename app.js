const $=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width:730px), (max-aspect-ratio:4/5) and (max-width:1024px)');
const still=matchMedia('(max-height:560px), (prefers-reduced-motion:reduce)');
const pages='https://rahul-gembali.github.io/';
const source='https://github.com/Rahul-Gembali/';
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const work={
 ananta:{title:'Ananta Arcade',repo:'ananta-arcade',cta:'Play game',category:'Driving game',tech:'Three.js · WebGL · WebGPU',alt:'An orange car on a boulevard in Ananta City',summary:'Drive from an Indian-inspired city to a coastal road, through the mountains and up to a snow pass.',story:[
 ['A city I wanted to drive through','I wanted a drive that felt familiar, with auto-rickshaws in traffic and Indian architecture along the route. Ananta City puts interpretations of Charminar and the Konark Sun Temple on the same boulevard.'],
 ['Finding the right feel','I used AI-assisted prototyping to iterate on steering, tyre grip and collision response. I kept returning to the transition from city streets to an open highway. The car, its damage and the trip distance all travel with you.'],
 ['Try it','Pick a car and leave the garage. Follow the signs to the Outer Ring Road or choose Grand Tour to drive from the coast to a snow pass.']]},
 kestrel:{title:'Kestrel',repo:'drone-fleet-simulator',cta:'Run simulation',category:'Mission planner',tech:'React · TypeScript · Three.js',alt:'Aerial map of a simulated flood response with drone routes and assigned sites',summary:'Replan a drone fleet’s flood survey as priorities change, routes close and batteries run low.',story:[
 ['A 25-hour brief','For IGNITE, I worked on a simulation of four drones surveying a flooded area. I wanted judges to see why a route changed, which drone took over, and what the change cost.'],
 ['Making the decision visible','The planner compares a straightforward nearest-task approach with routes that account for sensor requirements, urgency, battery reserves and separation. Old routes fade behind new ones so a handoff is easy to spot.'],
 ['Try it','Open the Highwater scenario, raise a task’s priority and replan the fleet. Compare the new flight paths and mission scores. The 3D terrain is a later iteration of the original map.']]},
 campus:{title:'CampusQuiz',repo:'CampusQuiz-Next',cta:'Try demo',category:'Education',tech:'JavaScript · IndexedDB · Gemini / OpenRouter',alt:'CampusQuiz student sign-in and campus photograph',summary:'Create a quiz as a teacher, then switch to a student’s view to take it and review your results.',story:[
 ['Two sides of a classroom','I designed separate paths for students and faculty. Students can take practice tests and revisit earlier attempts. Faculty can build question banks and review exams.'],
 ['Keeping setup small','I broke the optional AI setup into three choices, the provider, the API key and the model. The preview stores demo records in the browser and can be explored without connecting an AI account.'],
 ['Try it','Select Try demo to see the student experience, or Faculty and Open demo to explore the exam builder. This is an independent prototype. Use fictional data only.']]}
};
const archive=[
 ['f1','F1 Kinetic Scroll','Motion','f1-kinetic-scroll','I generated an assembled car and a second image with its parts separated vertically. I used video generation to connect them, split the transition into 96 frames and linked playback to scrolling on a canvas. The illusion of depth comes from that image sequence.'],
 ['zen','Zen Garden Snake','Games','zen-garden-snake','A snake carves a path through raked sand, collecting cherry blossoms. I used black lacquer, gold seams and the trail left by each turn to give a familiar game a different rhythm.'],
 ['owl','Tracking Owl','Motion','Tracking-Owl','I turned a stippled illustration into a cursor-tracking owl. The eyes sit behind a feather mask and make tiny movements between blinks. This experiment led me to try full-body tracking in Mecha Lab.'],
 ['chess','Minimal Chess','Games','minimal-chess','A board designed for two people sharing a phone. The pieces can rotate in place so each player has a comfortable view. Online multiplayer is experimental.'],
 ['night','The Night Junction','Games','Atmospheric-Game','A lantern-lit wagon ride through a forest. I explored how a small pool of moving light, animal reactions and hand-painted shapes can make a 2D scene feel deep.'],
 ['code','Secret Code','Tools','Secret-Code','One of my first interactive web tools. It turns text into Morse code and lets you see and hear the timing at different speeds.'],
 ['python','Python Roadmap','Tools','Python-Roadmap','A visual study guide I put together to map a path from Python basics to AI development. It organizes 28 chapters into six phases, with projects to try along the way.'],
 ['meridian','Meridian Wealth','Tools','Investment-Calculator','A calculator interface for comparing investment scenarios. I explored how to keep inputs, assumptions and results readable when switching between different calculators.'],
 ['portrait','Mecha Lab','Motion','strike-x105','The interactive model on this page. I started with a front-view reference, refined the side profiles and worked on how the eyes, head, shoulders, hips and feet move together. Try the full viewer to rotate the robot or inspect its geometry.']
];
const milestones=[
 {title:'IGNITE 2026',label:'Hackathon',stamp:'Certificate of Achievement',paper:'#ffc400',subtitle:'Kestrel · Drone fleet simulator',details:'My team reached the final evaluation at IGNITE with a flood-response simulator. I received a Certificate of Achievement for the project.',project:'kestrel'},
 {title:'Visakhapatnam City Police',label:'Internship',stamp:'On-site · 2026',paper:'#e9e8dc',subtitle:'Cyber Cell · One month',details:'Before starting college, I spent a month at the Cyber Cell in Yendada and the Commissioner’s Office. I helped visitors prepare written complaints and saw how the department handles requests from the public.'},
 {title:'Space settlement',label:'NSS',stamp:'School project',paper:'#9ebdff',subtitle:'National Space Society · Eighth grade',details:'In eighth grade, my team imagined a settlement in space near a Lagrange point. It was a theoretical group project and one of my earliest experiences turning a big idea into a proposal.'}
];
function menu(open){
 $('nav').classList.toggle('open',open);
 $('menu').setAttribute('aria-expanded',String(open))
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});
const dialog=$('detail'),body=$('detailBody');
let lastFocus=null;
function show(title,contents,zoom=false){
 if(!dialog.open)lastFocus=document.activeElement;
 $('detailTitle').textContent=title;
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
function enlarge(title,image,alt,back){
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
 if(back)$('back').onclick=back;
 $('in').onclick=()=>set(level+.5);$('out').onclick=()=>set(level-.5);
 img.onclick=()=>set(level===1?2:1);
 set(1)
}
function projectLinks(repo,cta){
 return '<div class="actions"><a class="btn hot" href="'+pages+repo+'/" target="_blank" rel="noopener">'+cta+'</a><a class="btn outline" href="'+source+repo+'" target="_blank" rel="noopener">'+icon('git')+'Source</a></div>'
}
function imageButton(id,title){
 return '<button class="dialogImg" aria-label="Enlarge preview"><img src="assets/'+id+'.webp" alt="'+title+' preview"></button>'
}
let selected='ananta';
function caseStudy(id){
 const p=work[id];
 show(p.title,imageButton(id,p.title)+'<div class="prose"><span class="tag">'+p.tech+'</span>'+p.story.map(([heading,text])=>'<h3>'+heading+'</h3><p>'+text+'</p>').join('')+projectLinks(p.repo,p.cta)+'</div>');
 body.querySelector('.dialogImg').onclick=()=>enlarge(p.title,'assets/'+id+'.webp',p.alt,()=>caseStudy(id))
}
// Each project owns its image. Reusing a single img.src can leave the last
// decoded project on screen while the next file is in transit.
const choices=all('[data-feature]');
const preview=$('preview'),initial=preview.querySelector('img');
const media=new Map();
function prepareImage(id){
 if(media.has(id))return media.get(id);
 const img=id==='ananta'?initial:new Image();
 img.alt=work[id].alt;
 img.decoding='async';
 img.onload=()=>{if(id===selected)preview.classList.remove('loading')};
 img.onerror=()=>{if(id===selected)selectError()};
 if(img!==initial)img.src='assets/'+id+'.webp';
 media.set(id,img);
 return img
}
function selectError(){
 preview.classList.remove('loading');preview.classList.add('failed');
 preview.disabled=true
}
prepareImage('ananta');
const preload=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return;
 preload.disconnect();
 if(!navigator.connection?.saveData)Object.keys(work).forEach(prepareImage)
},{rootMargin:'450px'});
preload.observe($('work'));
function selectProject(id){
 if(selected===id)return;
 selected=id;
 const p=work[id],img=prepareImage(id);
 $('work').dataset.theme=id;
 // CampusQuiz requires its own tab. Its screenshot and zoom stay here.
 $('live').hidden=id==='campus';
 choices.forEach((btn,i)=>{
  const active=btn.dataset.feature===id;
  btn.setAttribute('aria-pressed',String(active));
  if(active)$('count').textContent='0'+(i+1)
 });
 preview.classList.toggle('loading',!img.complete);
 preview.classList.remove('failed');
 preview.disabled=false;
 preview.querySelector('img').replaceWith(img);
 if(img.complete&&!img.naturalWidth)selectError();
 $('projectName').textContent=p.title;$('summary').textContent=p.summary;
 $('visit').href=pages+p.repo+'/';$('visit').firstElementChild.textContent=p.cta;
 if(!reduce.matches){
  $('feature').getAnimations().forEach(a=>a.cancel());
  $('feature').animate([{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.2,.8,.25,1)'})
 }
}
function liveProject(title,repo){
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
$('live').onclick=()=>liveProject(work[selected].title,work[selected].repo);

choices.forEach((btn,i)=>{
 btn.onclick=()=>selectProject(btn.dataset.feature);
 btn.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();const next=choices[(i+(/Right|Down/.test(e.key)?1:2))%3];next.focus();next.click()
   }
 }
});
$('preview').onclick=()=>enlarge(work[selected].title,'assets/'+selected+'.webp',work[selected].alt);
$('study').onclick=()=>caseStudy(selected);
let filter='All',expanded=false;
function openProject([id,name,category,repo,text]){
 show(name,imageButton(id,name)+'<div class="prose"><span class="tag">'+category+'</span><p>'+text+'</p>'+projectLinks(repo,'Open project')+'</div>');
 const launch=document.createElement('button');
 launch.className='btn outline';launch.innerHTML=icon('launch')+'Live preview';
 launch.onclick=()=>liveProject(name,repo);body.querySelector('.actions').append(launch);
 body.querySelector('.dialogImg').onclick=()=>enlarge(name,'assets/'+id+'.webp',name,()=>openProject([id,name,category,repo,text]))
}
function renderArchive(){
 const visible=archive.filter(item=>filter==='All'||filter===item[2]);
 const list=filter==='All'&&!expanded?visible.slice(0,3):visible;
 $('projects').replaceChildren(...list.map(entry=>{
    const [id,title]=entry;
    const button=document.createElement('button');button.className='project';
    button.innerHTML='<span class="thumb '+id+'"><img src="assets/'+id+'.webp" alt="" loading="lazy"></span><span class="projectName"><strong>'+title+'</strong>'+icon('plus')+'</span>';
    button.onclick=()=>openProject(entry);
    return button
 }));
 $('moreArchive').hidden=filter!=='All';
 $('moreArchive').textContent=expanded?'Show fewer projects':'Show all projects';
 $('moreArchive').setAttribute('aria-expanded',String(expanded));
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.filter)))
}
all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;expanded=false;renderArchive()});
$('moreArchive').onclick=()=>{expanded=!expanded;renderArchive();if(!expanded)$('archive').scrollIntoView();else $('projects').children[3]?.focus({preventScroll:true})};
renderArchive();
function milestone(m){
 if(m.image){enlarge(m.title,m.image,m.stamp);return}
 show(m.title,'<div class="prose storyText" style="--paper:'+m.paper+'">'+illustration(milestones.indexOf(m))+'<span class="tag">'+m.stamp+'</span><h3>'+m.subtitle+'</h3><p>'+m.details+'</p>'+(m.project?projectLinks(work[m.project].repo,'Explore Kestrel'):'')+'</div>')
}
// Small line illustrations distinguish the three stories while scans are pending.
const art=[
 '<path d="M18 57 40 35h20l22 22-22 22H40zM18 57h64M50 35v44"/><g fill="currentColor"><path d="m50 47 8 10-8 10-8-10z"/></g>'+[[21,28],[79,28],[21,85],[79,85]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="17"/><circle r="12"/><path d="M-8 0H8M0-8V8"/></g>').join('')+'<path d="m32 40 18 17 18-17M32 74l18-17 18 17"/>',
 '<path d="M50 10 89 25v28q0 31-39 47Q11 84 11 53V25ZM50 18l32 12v23q0 26-32 39-32-13-32-39V30Z"/><g transform="translate(50 53)"><circle r="22"/><circle r="15"/><path d="M-31 0H31M0-31V31M-8 0l6 6 12-14"/></g>',
 '<g transform="rotate(-28 50 55)"><circle cx="50" cy="55" r="29"/><ellipse cx="50" cy="55" rx="48" ry="11"/><ellipse cx="50" cy="55" rx="54" ry="16"/><circle cx="92" cy="45" r="4" fill="currentColor"/><path d="M31 33Q51 27 68 34M23 68Q50 86 78 65"/></g><path d="M12 20h14M19 13v14M78 92h12M84 86v12M80 13v9M76 18h8"/>'
];
const illustration=i=>'<svg class="artwork" viewBox="-6 0 112 112" aria-hidden="true">'+art[i]+'</svg>';
const section=$('recognition'),deck=$('decks'),pagesNav=document.querySelector('.pages');
const cards=milestones.map((m,i)=>{
 const b=document.createElement('button');
 b.className='milestone';b.style.setProperty('--paper',m.paper);
 b.innerHTML=m.image?'<img loading="lazy" alt="'+m.title+'" src="'+m.image+'">':
  illustration(i)+'<span class="stamp">0'+(i+1)+' &nbsp; / &nbsp; '+m.label+'</span>'+icon('expand')+'<strong>'+m.title+'</strong><span class="stamp">'+m.stamp+'</span>';
 b.onclick=()=>milestone(m);deck.appendChild(b);
 const tab=document.createElement('button');
 tab.textContent=m.label;tab.setAttribute('aria-label','View '+m.label+' milestone');
 tab.onclick=()=>{
  if(still.matches||tab.getAttribute('aria-pressed')==='true')return milestone(m);
  const span=section.offsetHeight-section.firstElementChild.offsetHeight;
  const goal=(small.matches?[.145,.50,.85]:[.17,.46,.795])[i];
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
  section.style.setProperty('--travel',progress);
  section.style.setProperty('--orbit',(progress*106-40)+'deg');
  section.style.setProperty('--approach',smooth((t+.16)/.19));
  next=progress<(phone ? .325:.315)?0:progress<(phone ? .665:.61)?1:2;
 }
 if(next!==focusCard){
  focusCard=next;section.dataset.story=String(next);
  document.dispatchEvent(new CustomEvent('portfolio:story',{detail:next}))
 }
 cards.forEach((card,i)=>{
   if(still.matches){card.removeAttribute('style');card.style.setProperty('--paper',milestones[i].paper);card.inert=false;return}
   const start=(phone?[-.10,.26,.60]:[-.12,.16,.48])[i];
   const end=(phone?[.375,.715,1.10]:[.49,.77,1.13])[i];
   const entry=smooth((t-start)/(phone ? .122:.17));
   const leave=smooth(1+(t-end)/(phone ? .104:.165));
   const side=i===1?1:-1;
   const dist=phone?(1-entry)*35+leave*92:(innerWidth>1000?30.8:32)*entry+leave*46;
   const turn=side*((1-entry)*59+leave*39);
   const y=phone?(1-entry)*-25+leave*14:(i===1?4:-3)+(1-entry)*5-leave*9;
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
let copyTimer;
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(document.querySelector('.email').textContent);$('feedback').textContent='Email copied'}
 catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('feedback').textContent='Email selected for copying'}
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('feedback').textContent='',2400)
};
