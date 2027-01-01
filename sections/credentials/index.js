import {credentials} from './data.js';
import {body,show,enlarge} from '../../shared/dialog.js';
import {$,icon} from '../../shared/dom.js';

export function init(){
 const grid=$('credential-grid');
 for(const record of credentials){
  const card=document.createElement('button');
  card.type='button';
  card.className='credential-card'+(record.image?'':' credential-activity');
  card.style.setProperty('--credential-accent',record.accent);
  const media=record.image?'<div class="credential-media"><img loading="lazy" decoding="async" alt="" src="'+record.image+'"></div>':
  '<div class="credential-media credential-orbit" aria-hidden="true"><i></i><i></i><i></i><span>'+icon('target')+'</span></div>';
  card.innerHTML=media+'<div class="credential-info"><span class="credential-status">'+record.status+'</span><strong>'+record.title+'</strong><span class="credential-issuer">'+record.issuer+'</span><span class="credential-open">'+(record.image?'View certificate':'Read about application')+icon(record.image?'expand':'arrow')+'</span></div>';
  card.setAttribute('aria-label',(record.image?'View certificate: ':'Learn more: ')+record.title);
  card.onclick=()=>{
   if(record.image)enlarge(record.title,record.image,record.status+' — '+record.issuer);
   else {
    show(record.title,'<div class="prose"><span class="tag"></span><h3></h3><p></p></div>');
    body.querySelector('.tag').textContent=record.status;
    body.querySelector('h3').textContent=record.issuer;
    body.querySelector('p').textContent=record.description;
   }
  };
  grid.append(card);
 }
}
