import {$,all,icon} from '../../shared/dom.js';
import {body,show,imageButton,enlarge,projectLinks,liveProject} from '../../shared/dialog.js';
import {archive} from './data.js';
import {springPills} from '../../shared/springs.js';
export function init(){
 let filter='All',expanded=false;
 const filters=all('[data-filter]'),pills=springPills($('archive').querySelector('.filters'));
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
  filters.forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.filter)));
  pills.set([filters.findIndex(b=>b.dataset.filter===filter)])
 }
 all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;expanded=false;renderArchive()});
 $('moreArchive').onclick=()=>{expanded=!expanded;renderArchive();if(!expanded)$('archive').scrollIntoView();else $('projects').children[3]?.focus({preventScroll:true})};
 renderArchive();
}
