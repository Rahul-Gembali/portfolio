import {$} from '../../shared/dom.js';
export function init(){
 if(!$('menu'))return;
 function menu(open){
  $('nav').classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',String(open))
 }
 $('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
 document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});
}
