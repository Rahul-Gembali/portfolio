import {$,all,pages} from '../../shared/dom.js';
import {body,show,imageButton,enlarge,projectLinks,liveProject} from '../../shared/dialog.js';
import {work} from './data.js';
export function init(){
 const ids=Object.keys(work);
 if(!ids.length){$('work').hidden=true;return}
 const first=ids[0];
 let selected=null;
 function caseStudy(id){
  const p=work[id];
  show(p.title,imageButton(id,p.title)+'<div class="prose"><span class="tag">'+p.tech+'</span>'+p.story.map(([heading,text])=>'<h3>'+heading+'</h3><p>'+text+'</p>').join('')+projectLinks(p.repo,p.cta)+'</div>');
  body.querySelector('.dialogImg').onclick=()=>enlarge(p.title,'assets/'+id+'.webp',p.alt,()=>caseStudy(id))
 }
 // Each project owns its image. Reusing a single img.src can leave the last
 // decoded project on screen while the next file is in transit.
 const group=$('work').querySelector('.choices');
 // Data is authoritative; the HTML buttons are the no-JS fallback.
 group.replaceChildren(...ids.map(id=>{
  const button=document.createElement('button');button.dataset.feature=id;
  const title=document.createElement('span'),label=document.createElement('small');
  title.textContent=work[id].title;label.textContent=work[id].label??work[id].category;
  button.append(title,label);return button
 }));
 const choices=[...group.children];
 $('work').dataset.featureCount=ids.length;
 $('count').nextSibling.textContent=' / '+String(ids.length).padStart(2,'0');
 const preview=$('preview'),initial=preview.querySelector('img');
 const media=new Map();
 function prepareImage(id){
  if(media.has(id))return media.get(id);
  const img=id===first?initial:new Image();
  img.alt=work[id].alt;
  img.decoding='async';
  img.onload=()=>{if(id===selected)preview.classList.remove('loading')};
  img.onerror=()=>{if(id===selected)selectError()};
  if(img!==initial||!img.getAttribute('src')?.endsWith('/'+id+'.webp'))img.src='assets/'+id+'.webp';
  media.set(id,img);
  return img
 }
 function selectError(){
  preview.classList.remove('loading');preview.classList.add('failed');
  preview.disabled=true
 }
 prepareImage(first);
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
  $('work').dataset.theme=p.theme??(['ananta','kestrel','campus'].includes(id)?id:'ananta');
  // CampusQuiz requires its own tab. Its screenshot and zoom stay here.
  $('live').hidden=p.embed===false;
  choices.forEach((btn,i)=>{
   const active=btn.dataset.feature===id;
   btn.setAttribute('aria-pressed',String(active));
   if(active)$('count').textContent=String(i+1).padStart(2,'0')
  });
  preview.classList.toggle('loading',!img.complete);
  preview.classList.remove('failed');
  preview.disabled=false;
  preview.querySelector('img').replaceWith(img);
  if(img.complete&&!img.naturalWidth)selectError();
  $('projectName').textContent=p.title;$('summary').textContent=p.summary;
  $('visit').href=pages+p.repo+'/';$('visit').firstElementChild.textContent=p.cta;
  document.dispatchEvent(new CustomEvent('portfolio:project',{detail:id}))
 }
 $('live').onclick=()=>liveProject(work[selected].title,work[selected].repo);

 choices.forEach((btn,i)=>{
  btn.onclick=()=>selectProject(btn.dataset.feature);
  btn.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();const next=choices[(i+(/Right|Down/.test(e.key)?1:choices.length-1))%choices.length];next.focus();next.click()
    }
  }
 });
 $('preview').onclick=()=>enlarge(work[selected].title,'assets/'+selected+'.webp',work[selected].alt);
 $('study').onclick=()=>caseStudy(selected);
 selectProject(first);
}
