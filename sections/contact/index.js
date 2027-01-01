import {$} from '../../shared/dom.js';
export function init(){
 let copyTimer;
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(document.querySelector('.email').textContent);$('feedback').textContent='Email copied'}
  catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('feedback').textContent='Email selected for copying'}
  clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('feedback').textContent='',2400)
 };
}
